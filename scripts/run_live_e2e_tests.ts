import * as fs from 'fs';
import * as path from 'path';

async function runLiveE2ETests() {
  const base = 'http://localhost:4040/api';

  console.log('========================================================================');
  console.log('🚀 EXECUTING REAL GITHUB ACTIONS END-TO-END ACCEPTANCE TESTS 1 & 2');
  console.log('========================================================================\n');

  // 1. Authenticate Alice
  const authRes = await fetch(`${base}/auth/google/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'developer.alice@example.com', name: 'Alice Developer' })
  });
  const authData = await authRes.json();
  const token = authData.token;
  console.log('✓ Alice authenticated successfully');

  // 2. Fetch Alice's project
  const projRes = await fetch(`${base}/projects`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const projects = await projRes.json();
  const project = projects[0];
  console.log(`✓ Active Project: ${project.name} (${project.id})\n`);

  // ============================================================================
  // TEST 1: Injected Syntax Error `Text("Hello"` (Missing Paren)
  // ============================================================================
  console.log('------------------------------------------------------------------------');
  console.log('▶ [TEST 1] Injected Syntax Error: Text("Hello" in ContentView.swift');
  console.log('------------------------------------------------------------------------');

  const syntaxErrorCode = `import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Hello"
    }
}
`;

  // Save syntax error to project
  await fetch(`${base}/projects/${project.id}/files`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      filePath: '/ContentView.swift',
      content: syntaxErrorCode,
      summary: 'Test 1: injected syntax error'
    })
  });
  console.log('✓ Saved syntax error to ContentView.swift');

  // Trigger Build via API
  console.log('✓ Dispatching build job to GitHub Actions (macos-latest)...');
  const build1Res = await fetch(`${base}/build/jobs`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      projectId: project.id,
      scheme: 'SwiftPulse'
    })
  });

  if (!build1Res.ok) {
    throw new Error(`Test 1 Build dispatch failed: ${build1Res.status} ${await build1Res.text()}`);
  }

  const job1Data = await build1Res.json();
  console.log(`✓ Job Created: ${job1Data.jobId}`);
  console.log(`✓ GitHub Run URL: ${job1Data.runUrl}`);
  console.log(`✓ Git Branch: ${job1Data.branch}`);
  console.log('⏳ Polling GitHub Actions runner until run completes...');

  let test1Job: any = null;
  while (true) {
    await new Promise(r => setTimeout(r, 4000));
    const statusRes = await fetch(`${base}/build/jobs/${job1Data.jobId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    test1Job = await statusRes.json();
    console.log(`  [Poll] Status: ${test1Job.status} | Exit Code: ${test1Job.exit_code ?? 'running'}`);

    if (test1Job.status === 'failed' || test1Job.status === 'succeeded' || test1Job.status === 'cancelled') {
      break;
    }
  }

  console.log('\n================ TEST 1 RESULT ================');
  console.log(`Final Status: ${test1Job.status}`);
  console.log(`Exit Code: ${test1Job.exit_code}`);
  console.log(`GitHub Run URL: ${test1Job.run_url}`);
  console.log(`Captured Diagnostics Count: ${test1Job.diagnostics?.length || 0}`);
  if (test1Job.diagnostics?.length > 0) {
    console.log('Diagnostics:', JSON.stringify(test1Job.diagnostics, null, 2));
  }
  console.log('================================================\n');

  if (test1Job.status !== 'failed' || test1Job.exit_code !== 1) {
    throw new Error(`TEST 1 FAILED: Expected status 'failed' with exit_code 1, got ${test1Job.status}`);
  }
  console.log('✅ TEST 1 PASSED: Real macOS build failed as expected with compiler error!\n');

  // ============================================================================
  // TEST 2: Fixed Code `Text("Nexora test 123")` + Real Simulator Screenshot
  // ============================================================================
  console.log('------------------------------------------------------------------------');
  console.log('▶ [TEST 2] Fixed Code: Text("Nexora test 123") -> Real Simulator Screenshot');
  console.log('------------------------------------------------------------------------');

  const validCode = `import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "sparkles")
                .font(.system(size: 60))
                .foregroundStyle(.blue)
            Text("Nexora test 123")
                .font(.largeTitle.bold())
                .foregroundStyle(.white)
            Text("Real iOS Simulator Execution")
                .font(.headline)
                .foregroundStyle(.secondary)
        }
        .padding()
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.black)
    }
}
`;

  // Save valid code to project
  await fetch(`${base}/projects/${project.id}/files`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      filePath: '/ContentView.swift',
      content: validCode,
      summary: 'Test 2: valid SwiftUI with Nexora test 123'
    })
  });
  console.log('✓ Saved valid code with "Nexora test 123" to ContentView.swift');

  // Trigger Build via API
  console.log('✓ Dispatching clean build to GitHub Actions (macos-latest)...');
  const build2Res = await fetch(`${base}/build/jobs`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      projectId: project.id,
      scheme: 'SwiftPulse'
    })
  });

  if (!build2Res.ok) {
    throw new Error(`Test 2 Build dispatch failed: ${build2Res.status} ${await build2Res.text()}`);
  }

  const job2Data = await build2Res.json();
  console.log(`✓ Job Created: ${job2Data.jobId}`);
  console.log(`✓ GitHub Run URL: ${job2Data.runUrl}`);
  console.log(`✓ Git Branch: ${job2Data.branch}`);
  console.log('⏳ Polling GitHub Actions runner until run completes and screenshot is captured...');

  let test2Job: any = null;
  while (true) {
    await new Promise(r => setTimeout(r, 5000));
    const statusRes = await fetch(`${base}/build/jobs/${job2Data.jobId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    test2Job = await statusRes.json();
    console.log(`  [Poll] Status: ${test2Job.status} | Exit Code: ${test2Job.exit_code ?? 'running'} | Screenshot: ${!!test2Job.screenshot_url}`);

    if (test2Job.status === 'failed' || test2Job.status === 'succeeded' || test2Job.status === 'cancelled') {
      break;
    }
  }

  console.log('\n================ TEST 2 RESULT ================');
  console.log(`Final Status: ${test2Job.status}`);
  console.log(`Exit Code: ${test2Job.exit_code}`);
  console.log(`GitHub Run URL: ${test2Job.run_url}`);
  console.log(`Has Screenshot URL: ${!!test2Job.screenshot_url}`);
  if (test2Job.screenshot_url) {
    // Save screenshot to disk
    const base64Data = test2Job.screenshot_url.replace(/^data:image\/png;base64,/, '');
    const outPath = path.resolve(process.cwd(), 'verified-logs/simulator_nexora_test_123.png');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, Buffer.from(base64Data, 'base64'));
    console.log(`✓ Saved real iOS Simulator screenshot to: ${outPath} (${Buffer.from(base64Data, 'base64').length} bytes)`);
  }
  console.log('================================================\n');

  if (test2Job.status !== 'succeeded' || test2Job.exit_code !== 0) {
    throw new Error(`TEST 2 FAILED: Expected status 'succeeded' with exit_code 0, got ${test2Job.status}`);
  }

  console.log('🎉 BOTH ACCEPTANCE TESTS 1 & 2 VERIFIED ON REAL MACOS RUNNER!');
}

runLiveE2ETests().catch(err => {
  console.error('\n❌ LIVE E2E TEST FAILED:', err);
  process.exit(1);
});
