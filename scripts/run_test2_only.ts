import * as fs from 'fs';
import * as path from 'path';

async function runTest2() {
  const base = 'http://localhost:4040/api';

  console.log('========================================================================');
  console.log('🚀 EXECUTING TEST 2: Valid SwiftUI Code -> Real Simulator Screenshot');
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

  // 3. Inject valid code with "Nexora test 123"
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

  // 4. Trigger Build via API
  console.log('✓ Dispatching build job to GitHub Actions (macos-latest)...');
  const buildRes = await fetch(`${base}/build/jobs`, {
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

  if (!buildRes.ok) {
    throw new Error(`Build dispatch failed: ${buildRes.status} ${await buildRes.text()}`);
  }

  const jobData = await buildRes.json();
  console.log(`✓ Job Created: ${jobData.jobId}`);
  console.log(`✓ GitHub Run URL: ${jobData.runUrl}`);
  console.log(`✓ Git Branch: ${jobData.branch}`);
  console.log('⏳ Polling GitHub Actions runner until run completes and screenshot is captured...');

  let test2Job: any = null;
  while (true) {
    await new Promise(r => setTimeout(r, 5000));
    const statusRes = await fetch(`${base}/build/jobs/${jobData.jobId}`, {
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

  console.log('🎉 TEST 2 VERIFIED ON REAL MACOS RUNNER!');
}

runTest2().catch(err => {
  console.error('\n❌ TEST 2 FAILED:', err);
  process.exit(1);
});
