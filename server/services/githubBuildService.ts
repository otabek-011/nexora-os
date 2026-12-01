/**
 * Nexora OS — GitHub Actions macOS Build Service
 * 
 * Replaces obsolete physical Mac WebSocket agent with genuine GitHub Actions (macos-latest)
 * execution pipeline. Handles git tree commits, workflow dispatch, log streaming,
 * diagnostic error parsing, and simulator screenshot retrieval.
 */

export interface ProjectFile {
  path: string;
  content: string;
}

export interface BuildDiagnostic {
  file: string;
  line: number;
  column: number;
  message: string;
  raw: string;
}

export function getGithubConfig(): { token: string; repo: string } {
  const repo = process.env.GITHUB_REPO?.trim() || '';
  const token = repo ? process.env.GITHUB_TOKEN || '' : '';
  return { token, repo };
}

/**
 * Diagnostic parser: extracts file:line:col: error from genuine Xcode/Swift logs
 * and maps runner paths (/tmp/... or /Users/...) back to project-relative paths.
 */
export function parseCompilerDiagnostics(log: string): BuildDiagnostic[] {
  const diagnostics: BuildDiagnostic[] = [];
  if (!log) return diagnostics;

  // Pattern matches: [path/]filename.swift:line:col: error: message
  const regex = /(?:^|\n)(?:.*?\/)?([a-zA-Z0-9_\-]+\.swift):(\d+):(\d+):\s*(?:fatal\s+)?error:\s*(.+?)(?=\r?\n|$)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(log)) !== null) {
    const fileName = match[1];
    const line = parseInt(match[2], 10);
    const column = parseInt(match[3], 10);
    const message = match[4].trim();

    diagnostics.push({
      file: fileName,
      line,
      column,
      message,
      raw: match[0].trim()
    });
  }

  return diagnostics;
}

/**
 * Pushes project files to a dedicated per-project branch (nexora/<projectId>)
 * using GitHub's Git Data API (Tree -> Commit -> Ref) in a single atomic transaction.
 */
export async function pushProjectToBranch(
  projectId: string,
  files: ProjectFile[]
): Promise<{ commitSha: string; branch: string }> {
  const { token, repo } = getGithubConfig();
  if (!token) {
    throw {
      code: 'GitHubTokenMissing',
      message: 'GitHub token missing. Please configure GITHUB_TOKEN in .env to execute genuine macOS builds on GitHub Actions.'
    };
  }

  const branchName = `nexora/${projectId}`;
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${token}`,
    'User-Agent': 'Nexora-OS-Studio/2.0'
  };

  // 1. Get default branch (master) HEAD commit
  const masterRefRes = await fetch(`https://api.github.com/repos/${repo}/git/ref/heads/master`, { headers });
  if (!masterRefRes.ok) {
    const errText = await masterRefRes.text();
    throw new Error(`Failed to read master branch from GitHub: ${masterRefRes.status} ${errText}`);
  }
  const masterRef = await masterRefRes.json();
  const masterCommitSha = masterRef.object.sha;

  // 2. Get master tree SHA
  const masterCommitRes = await fetch(`https://api.github.com/repos/${repo}/git/commits/${masterCommitSha}`, { headers });
  const masterCommit = await masterCommitRes.json();
  const baseTreeSha = masterCommit.tree.sha;

  // 3. Ensure project.yml and entry point are included
  const projectFiles = [...files];
  const hasProjectYml = projectFiles.some(f => f.path.endsWith('project.yml') || f.path === '/project.yml');
  if (!hasProjectYml) {
    projectFiles.push({
      path: 'project.yml',
      content: `name: SwiftPulse
options:
  bundleIdPrefix: com.nexora
  deploymentTarget:
    iOS: "17.0"
settings:
  base:
    SWIFT_VERSION: "5.0"
    IPHONEOS_DEPLOYMENT_TARGET: "17.0"
    CODE_SIGNING_ALLOWED: NO
    CODE_SIGN_IDENTITY: ""
    CODE_SIGNING_REQUIRED: NO
targets:
  SwiftPulse:
    type: application
    platform: iOS
    sources:
      - path: ContentView.swift
      - path: SwiftPulseApp.swift
    settings:
      base:
        GENERATE_INFOPLIST_FILE: YES
        INFOPLIST_KEY_CFBundleDisplayName: SwiftPulse
        INFOPLIST_KEY_LSRequiresIPhoneOS: YES
        INFOPLIST_KEY_UIApplicationSceneManifest_Generation: YES
        PRODUCT_BUNDLE_IDENTIFIER: com.nexora.SwiftPulse
        PRODUCT_NAME: $(TARGET_NAME)
        TARGETED_DEVICE_FAMILY: "1,2"
`
    });
  }

  // Ensure SwiftPulseApp.swift exists
  const hasAppSwift = projectFiles.some(f => f.path.includes('App.swift'));
  if (!hasAppSwift) {
    projectFiles.push({
      path: 'SwiftPulseApp.swift',
      content: `import SwiftUI

@main
struct SwiftPulseApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
`
    });
  }

  // 4. Construct tree items
  const treeItems = projectFiles.map(f => ({
    path: f.path.replace(/^\/+/, ''),
    mode: '100644',
    type: 'blob',
    content: f.content
  }));

  // Create tree on GitHub
  const treeRes = await fetch(`https://api.github.com/repos/${repo}/git/trees`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeItems
    })
  });
  if (!treeRes.ok) {
    throw new Error(`Failed to create git tree on GitHub: ${treeRes.status} ${await treeRes.text()}`);
  }
  const treeData = await treeRes.json();
  const newTreeSha = treeData.sha;

  // 5. Create Commit
  const commitRes = await fetch(`https://api.github.com/repos/${repo}/git/commits`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `feat(nexora): trigger build for project ${projectId} [skip ci]`,
      tree: newTreeSha,
      parents: [masterCommitSha]
    })
  });
  if (!commitRes.ok) {
    throw new Error(`Failed to create git commit on GitHub: ${commitRes.status} ${await commitRes.text()}`);
  }
  const commitData = await commitRes.json();
  const newCommitSha = commitData.sha;

  // 6. Update or create branch ref
  const updateRefRes = await fetch(`https://api.github.com/repos/${repo}/git/refs/heads/${encodeURIComponent(branchName)}`, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: newCommitSha, force: true })
  });

  if (updateRefRes.status === 404 || updateRefRes.status === 422) {
    // Reference does not exist yet: create new branch ref
    const createRefRes = await fetch(`https://api.github.com/repos/${repo}/git/refs`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ref: `refs/heads/${branchName}`,
        sha: newCommitSha
      })
    });
    if (!createRefRes.ok) {
      throw new Error(`Failed to create branch ${branchName}: ${createRefRes.status} ${await createRefRes.text()}`);
    }
  } else if (!updateRefRes.ok) {
    throw new Error(`Failed to update branch ${branchName}: ${updateRefRes.status} ${await updateRefRes.text()}`);
  }

  return { commitSha: newCommitSha, branch: branchName };
}

/**
 * Triggers workflow_dispatch for nexora-run.yml and polls for the generated run ID
 */
export async function triggerWorkflowRun(
  projectId: string,
  branchName: string
): Promise<{ runId: number; runUrl: string }> {
  const { token, repo } = getGithubConfig();
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${token}`,
    'User-Agent': 'Nexora-OS-Studio/2.0'
  };

  const dispatchTime = Date.now();

  // 1. Dispatch workflow
  const dispatchRes = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/nexora-run.yml/dispatches`,
    {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ref: branchName,
        inputs: {
          project_id: projectId
        }
      })
    }
  );

  if (!dispatchRes.ok) {
    const errText = await dispatchRes.text();
    throw new Error(`Failed to dispatch workflow: ${dispatchRes.status} ${errText}`);
  }

  // 2. Poll for the newly created workflow run (retry up to 8 times with 1.5s interval)
  for (let attempt = 0; attempt < 8; attempt++) {
    await new Promise(r => setTimeout(r, 1500));

    const runsRes = await fetch(
      `https://api.github.com/repos/${repo}/actions/runs?branch=${encodeURIComponent(branchName)}&event=workflow_dispatch&per_page=5`,
      { headers }
    );

    if (runsRes.ok) {
      const data = await runsRes.json();
      const run = data.workflow_runs?.[0];
      if (run) {
        const runCreated = new Date(run.created_at).getTime();
        // Ensure this run was triggered near our dispatch time (-15s tolerance)
        if (runCreated >= dispatchTime - 15000) {
          return {
            runId: run.id,
            runUrl: run.html_url
          };
        }
      }
    }
  }

  // Fallback to latest run on branch
  const fallbackRes = await fetch(
    `https://api.github.com/repos/${repo}/actions/runs?branch=${encodeURIComponent(branchName)}&per_page=1`,
    { headers }
  );
  if (fallbackRes.ok) {
    const data = await fallbackRes.json();
    const run = data.workflow_runs?.[0];
    if (run) {
      return { runId: run.id, runUrl: run.html_url };
    }
  }

  throw new Error('Workflow dispatched successfully, but run ID polling timed out. Please check GitHub Actions.');
}

/**
 * Checks workflow run status and retrieves raw logs and simulator screenshot
 */
export async function fetchRunDetails(runId: number): Promise<{
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';
  conclusion: string | null;
  runUrl: string;
  log: string;
  diagnostics: BuildDiagnostic[];
  screenshotUrl: string | null;
  exitCode: number | null;
}> {
  const { token, repo } = getGithubConfig();
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${token}`,
    'User-Agent': 'Nexora-OS-Studio/2.0'
  };

  const runRes = await fetch(`https://api.github.com/repos/${repo}/actions/runs/${runId}`, { headers });
  if (!runRes.ok) {
    throw new Error(`Failed to query run #${runId}: ${runRes.status}`);
  }
  const runData = await runRes.json();

  const rawStatus = runData.status; // queued, in_progress, completed
  const conclusion = runData.conclusion; // success, failure, cancelled, null
  const runUrl = runData.html_url;

  let mappedStatus: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' = 'queued';
  let exitCode: number | null = null;

  if (rawStatus === 'queued') {
    mappedStatus = 'queued';
  } else if (rawStatus === 'in_progress') {
    mappedStatus = 'running';
  } else if (rawStatus === 'completed') {
    if (conclusion === 'success') {
      mappedStatus = 'succeeded';
      exitCode = 0;
    } else if (conclusion === 'failure') {
      mappedStatus = 'failed';
      exitCode = 1;
    } else {
      mappedStatus = 'cancelled';
      exitCode = 130;
    }
  }

  let log = '';
  let diagnostics: BuildDiagnostic[] = [];
  let screenshotUrl: string | null = null;

  // Retrieve job details & logs if running or completed
  if (rawStatus === 'in_progress' || rawStatus === 'completed') {
    const jobsRes = await fetch(`https://api.github.com/repos/${repo}/actions/runs/${runId}/jobs`, { headers });
    if (jobsRes.ok) {
      const jobsData = await jobsRes.json();
      const mainJob = jobsData.jobs?.[0];
      if (mainJob) {
        // Fetch raw log for this job
        try {
          const logRes = await fetch(`https://api.github.com/repos/${repo}/actions/jobs/${mainJob.id}/logs`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (logRes.ok) {
            log = await logRes.text();
            diagnostics = parseCompilerDiagnostics(log);
          }
        } catch {
          // Log may still be buffering on runner
        }
      }
    }
  }

  // If succeeded, fetch the real iOS Simulator screenshot
  if (mappedStatus === 'succeeded') {
    try {
      screenshotUrl = await fetchSimulatorScreenshot();
    } catch (e: any) {
      console.warn('[GitHub Build] Could not fetch simulator screenshot:', e.message);
    }
  }

  return {
    status: mappedStatus,
    conclusion,
    runUrl,
    log,
    diagnostics,
    screenshotUrl,
    exitCode
  };
}

/**
 * Downloads the simulator screenshot from the orphan branch (nexora-results)
 * and returns it as a data URL for display in the iOS Simulator pane.
 */
export async function fetchSimulatorScreenshot(): Promise<string | null> {
  const { token, repo } = getGithubConfig();
  if (!token) return null;

  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${token}`,
    'User-Agent': 'Nexora-OS-Studio/2.0'
  };

  const res = await fetch(`https://api.github.com/repos/${repo}/contents/results/simulator.png?ref=nexora-results`, {
    headers
  });

  if (res.ok) {
    const data = await res.json();
    if (data.content) {
      const cleanBase64 = data.content.replace(/\r?\n/g, '');
      return `data:image/png;base64,${cleanBase64}`;
    } else if (data.download_url) {
      const rawRes = await fetch(data.download_url, { headers: { Authorization: `Bearer ${token}` } });
      if (rawRes.ok) {
        const buf = await rawRes.arrayBuffer();
        return `data:image/png;base64,${Buffer.from(buf).toString('base64')}`;
      }
    }
  }

  return null;
}
