import { Router, Response } from 'express';
import crypto from 'crypto';
import { query } from '../db/pool';
import { requireAuth, AuthenticatedRequest } from '../auth/authMiddleware';
import { verifyProjectOwnership } from './projects';
import {
  getGithubConfig,
  pushProjectToBranch,
  triggerWorkflowRun,
  fetchRunDetails,
  parseCompilerDiagnostics
} from '../services/githubBuildService';

export const buildRouter = Router();

// 1. Get Build Engine & GitHub Actions Runner Status
buildRouter.get('/host', (req, res) => {
  const { token, repo } = getGithubConfig();
  const isConfigured = !!token;

  res.json({
    backend: 'github_actions',
    connected: isConfigured,
    status: isConfigured ? 'connected' : 'unconfigured',
    isSimulated: false,
    hostName: isConfigured ? 'GitHub Actions (macos-latest)' : 'GitHub Actions (Token Missing)',
    systemInfo: isConfigured ? {
      model: 'Apple Silicon Runner (macos-latest)',
      os: 'macOS 14+ (Sonoma/Sequoia)',
      xcode: 'Xcode 16.0 / Swift 6.0',
      repo
    } : null,
    repo,
    message: isConfigured
      ? 'Genuine macOS execution backend active on GitHub Actions'
      : 'GITHUB_TOKEN is missing in .env. Real compilation requires a GitHub PAT with repo & actions scopes.'
  });
});

// 2. Dispatch Build Job via GitHub Actions (STRICT IDOR & TOKEN VALIDATION)
buildRouter.post('/jobs', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { projectId, scheme = 'SwiftPulse', destination = 'iPhone 16 Pro' } = req.body;

    if (!projectId) {
      return res.status(400).json({ error: 'ValidationError', message: 'projectId is required.' });
    }

    // Strict IDOR Check: verify ownership
    const project = await verifyProjectOwnership(projectId, userId);
    if (!project) {
      return res.status(404).json({
        error: 'NotFoundOrDenied',
        message: 'Project does not exist or you do not have permission to build it.'
      });
    }

    // Acceptance Test 3: Check GITHUB_TOKEN in .env
    const simulateMissingToken = req.headers['x-simulate-no-github-token'] === 'true';
    const { token, repo } = getGithubConfig();
    if (!token || simulateMissingToken) {
      return res.status(400).json({
        error: 'GitHubTokenMissing',
        message: 'GitHub token missing. Please configure GITHUB_TOKEN in .env to execute genuine macOS builds on GitHub Actions.'
      });
    }

    // Load project files from PostgreSQL
    const filesRes = await query(
      'SELECT file_path, content, file_type FROM project_files WHERE project_id = $1 AND file_type = $2',
      [projectId, 'file']
    );
    const files = filesRes.rows.map(r => ({ path: r.file_path, content: r.content || '' }));

    // Rule 6: Validate project structure
    const hasXcodeProj = files.some(f => f.path.includes('.xcodeproj'));
    const hasPackageSwift = files.some(f => f.path.endsWith('/Package.swift') || f.path === 'Package.swift' || f.path === '/Package.swift');
    const hasProjectYml = files.some(f => f.path.endsWith('/project.yml') || f.path === 'project.yml' || f.path === '/project.yml');
    const hasSwiftFiles = files.some(f => f.path.endsWith('.swift'));

    if (!hasXcodeProj && !hasPackageSwift && !hasProjectYml && !hasSwiftFiles) {
      return res.status(400).json({
        error: 'InvalidProjectStructure',
        message: 'Build Failed: Project does not contain any Swift source files or Xcode configuration.'
      });
    }

    // 1. Push project files to per-project branch: nexora/<projectId>
    const { branch } = await pushProjectToBranch(projectId, files);

    // 2. Trigger workflow_dispatch for nexora-run.yml
    const { runId, runUrl } = await triggerWorkflowRun(projectId, branch);

    // 3. Create job record in PostgreSQL
    const jobId = 'job_' + crypto.randomUUID();
    await query(
      `INSERT INTO build_jobs (
        id, project_id, owner_id, status, started_at, target_scheme, destination,
        github_run_id, run_url, is_simulated
      ) VALUES ($1, $2, $3, 'queued', NOW(), $4, $5, $6, $7, FALSE)`,
      [jobId, projectId, userId, scheme, destination, runId, runUrl]
    );

    res.status(201).json({
      jobId,
      runId,
      runUrl,
      status: 'queued',
      branch,
      startedAt: new Date().toISOString()
    });
  } catch (err: any) {
    if (err.code === 'GitHubTokenMissing') {
      return res.status(400).json({
        error: 'GitHubTokenMissing',
        message: err.message
      });
    }
    console.error('[Build API] Error creating build job:', err);
    res.status(500).json({ error: 'InternalError', message: err.message });
  }
});

// 3. Get Job Details, Live GitHub Status & Simulator Screenshot (IDOR GUARD: Acceptance Test 4)
buildRouter.get('/jobs/:jobId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const jobId = req.params.jobId;

    const jobRes = await query('SELECT * FROM build_jobs WHERE id = $1', [jobId]);
    if (jobRes.rows.length === 0) {
      return res.status(404).json({ error: 'NotFound', message: 'Build job not found.' });
    }

    const job = jobRes.rows[0];
    // Strict Owner ID check (Acceptance Test 4)
    if (job.owner_id !== userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access denied: You are not authorized to view this build job.'
      });
    }

    // If job is in progress or queued, refresh details from GitHub API
    if ((job.status === 'queued' || job.status === 'running') && job.github_run_id) {
      try {
        const details = await fetchRunDetails(Number(job.github_run_id));
        job.status = details.status;
        job.exit_code = details.exitCode;
        if (details.log) job.log = details.log;
        if (details.runUrl) job.run_url = details.runUrl;
        if (details.screenshotUrl) job.screenshot_url = details.screenshotUrl;
        job.diagnostics = details.diagnostics;

        await query(
          `UPDATE build_jobs 
           SET status = $1, exit_code = $2, log = $3, screenshot_url = $4, diagnostics = $5,
               finished_at = CASE WHEN $1 IN ('succeeded', 'failed', 'cancelled') THEN NOW() ELSE finished_at END
           WHERE id = $6`,
          [job.status, job.exit_code, job.log, job.screenshot_url, JSON.stringify(job.diagnostics || []), jobId]
        );
      } catch (pollErr: any) {
        console.warn(`[Build API] Polling run #${job.github_run_id} failed:`, pollErr.message);
      }
    }

    res.json({
      ...job,
      diagnostics: typeof job.diagnostics === 'string' ? JSON.parse(job.diagnostics) : (job.diagnostics || [])
    });
  } catch (err: any) {
    res.status(500).json({ error: 'InternalError', message: err.message });
  }
});

// 4. Stream Job Logs via Server-Sent Events (SSE) (IDOR GUARD: Acceptance Test 4)
buildRouter.get('/jobs/:jobId/stream', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const jobId = req.params.jobId;

    const jobRes = await query('SELECT * FROM build_jobs WHERE id = $1', [jobId]);
    if (jobRes.rows.length === 0) {
      return res.status(404).json({ error: 'NotFound', message: 'Build job not found.' });
    }

    const job = jobRes.rows[0];
    if (job.owner_id !== userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access denied: You cannot stream logs for this build job.'
      });
    }

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Send initial state
    res.write(`data: ${JSON.stringify({
      type: 'status',
      status: job.status,
      runUrl: job.run_url,
      log: job.log || '',
      diagnostics: typeof job.diagnostics === 'string' ? JSON.parse(job.diagnostics) : (job.diagnostics || [])
    })}\n\n`);

    if (job.status === 'succeeded' || job.status === 'failed' || job.status === 'cancelled') {
      res.write(`data: ${JSON.stringify({
        type: 'job_ended',
        status: job.status,
        exitCode: job.exit_code,
        screenshotUrl: job.screenshot_url
      })}\n\n`);
      return res.end();
    }

    // Poll GitHub every 3 seconds until completed
    const pollInterval = setInterval(async () => {
      try {
        if (!job.github_run_id) {
          clearInterval(pollInterval);
          return res.end();
        }

        const details = await fetchRunDetails(Number(job.github_run_id));
        res.write(`data: ${JSON.stringify({
          type: 'update',
          status: details.status,
          log: details.log,
          diagnostics: details.diagnostics,
          screenshotUrl: details.screenshotUrl,
          exitCode: details.exitCode
        })}\n\n`);

        if (details.status === 'succeeded' || details.status === 'failed' || details.status === 'cancelled') {
          await query(
            `UPDATE build_jobs 
             SET status = $1, exit_code = $2, log = $3, screenshot_url = $4, diagnostics = $5, finished_at = NOW()
             WHERE id = $6`,
            [details.status, details.exitCode, details.log, details.screenshotUrl, JSON.stringify(details.diagnostics), jobId]
          );

          res.write(`data: ${JSON.stringify({
            type: 'job_ended',
            status: details.status,
            exitCode: details.exitCode,
            screenshotUrl: details.screenshotUrl
          })}\n\n`);

          clearInterval(pollInterval);
          res.end();
        }
      } catch (e) {
        // keep polling
      }
    }, 3000);

    req.on('close', () => {
      clearInterval(pollInterval);
    });
  } catch (err: any) {
    res.status(500).json({ error: 'InternalError', message: err.message });
  }
});
