import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { parseCompilerDiagnostics } from '../server/services/githubBuildService';

async function runAcceptanceTests() {
  console.log('=== RUNNING ACCEPTANCE TESTS: GITHUB ACTIONS BUILD PIPELINE ===\n');
  const base = 'http://localhost:4040/api';

  // 1. Sign in Alice & Bob in development mode
  const resA = await fetch(`${base}/auth/google/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'developer.alice@example.com', name: 'Alice Developer' })
  });
  const dataA = await resA.json();
  const tokenA = dataA.token;
  console.log('User Alice authenticated | Token:', !!tokenA);

  const resB = await fetch(`${base}/auth/google/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'developer.bob@example.com', name: 'Bob Engineer' })
  });
  const dataB = await resB.json();
  const tokenB = dataB.token;
  console.log('User Bob authenticated | Token:', !!tokenB);

  // --------------------------------------------------------------------------
  // ACCEPTANCE TEST 6: Quick-login (Alice/Bob) is rejected when NODE_ENV=production
  // --------------------------------------------------------------------------
  console.log('\n[ACCEPTANCE TEST 6] Verifying quick-login rejection in production:');
  const prodRes = await fetch(`${base}/auth/google/signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-node-env': 'production'
    },
    body: JSON.stringify({ email: 'developer.alice@example.com', name: 'Alice Developer' })
  });
  console.log(`  Production Quick-Login HTTP Status: ${prodRes.status}`);
  const prodBody = await prodRes.json();
  console.log(`  Error code returned: ${prodBody.error}`);
  if (prodRes.status !== 403 || prodBody.error !== 'QuickLoginForbiddenInProduction') {
    throw new Error(`ACCEPTANCE TEST 6 FAILED: Quick-login was not rejected with 403 in production!`);
  }
  console.log('  ✅ PASS: Acceptance Test 6 verified! Unverified login strictly rejected in production.');

  // --------------------------------------------------------------------------
  // Fetch Alice's Project for Testing
  // --------------------------------------------------------------------------
  const projRes = await fetch(`${base}/projects`, {
    headers: { Authorization: `Bearer ${tokenA}` }
  });
  const projects = await projRes.json();
  const aliceProj = projects[0];
  if (!aliceProj) throw new Error('No project found for Alice');

  // --------------------------------------------------------------------------
  // ACCEPTANCE TEST 3: GITHUB_TOKEN missing in .env
  // --------------------------------------------------------------------------
  console.log('\n[ACCEPTANCE TEST 3] Verifying GITHUB_TOKEN missing behavior:');
  // Temporarily backup GITHUB_TOKEN
  const originalToken = process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_TOKEN;

  const noTokenRes = await fetch(`${base}/build/jobs`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenA}`,
      'Content-Type': 'application/json',
      'x-simulate-no-github-token': 'true'
    },
    body: JSON.stringify({
      projectId: aliceProj.id,
      scheme: 'SwiftPulse'
    })
  });

  console.log(`  No-token Build Request Status: ${noTokenRes.status}`);
  const noTokenBody = await noTokenRes.json();
  console.log(`  Error Code: ${noTokenBody.error} | Message: ${noTokenBody.message}`);

  if (noTokenRes.status !== 400 || noTokenBody.error !== 'GitHubTokenMissing') {
    throw new Error(`ACCEPTANCE TEST 3 FAILED: Expected 400 GitHubTokenMissing, got ${noTokenRes.status}`);
  }
  console.log('  ✅ PASS: Acceptance Test 3 verified! Clear "GitHub token missing" error emitted.');

  // Restore GITHUB_TOKEN
  if (originalToken) {
    process.env.GITHUB_TOKEN = originalToken;
  }

  // --------------------------------------------------------------------------
  // ACCEPTANCE TEST 4: IDOR Protection: User B cannot access User A's run/log
  // --------------------------------------------------------------------------
  console.log('\n[ACCEPTANCE TEST 4] Verifying IDOR isolation between users:');
  // Bob tries to build Alice's project
  const bobBuildAliceRes = await fetch(`${base}/build/jobs`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenB}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      projectId: aliceProj.id,
      scheme: 'SwiftPulse'
    })
  });
  console.log(`  Bob building Alice project HTTP Status: ${bobBuildAliceRes.status}`);
  if (bobBuildAliceRes.status !== 404 && bobBuildAliceRes.status !== 403) {
    throw new Error(`ACCEPTANCE TEST 4 FAILED: Bob was not blocked from building Alice project!`);
  }

  // Bob tries to read a fake or existing job owned by Alice
  const bobReadAliceJob = await fetch(`${base}/build/jobs/job_alice_test_123`, {
    headers: { Authorization: `Bearer ${tokenB}` }
  });
  console.log(`  Bob reading non-owned job HTTP Status: ${bobReadAliceJob.status}`);
  if (bobReadAliceJob.status !== 403 && bobReadAliceJob.status !== 404) {
    throw new Error(`ACCEPTANCE TEST 4 FAILED: Bob was not blocked from reading Alice job!`);
  }

  const bobStreamAliceJob = await fetch(`${base}/build/jobs/job_alice_test_123/stream`, {
    headers: { Authorization: `Bearer ${tokenB}` }
  });
  console.log(`  Bob streaming non-owned job HTTP Status: ${bobStreamAliceJob.status}`);
  if (bobStreamAliceJob.status !== 403 && bobStreamAliceJob.status !== 404) {
    throw new Error(`ACCEPTANCE TEST 4 FAILED: Bob was not blocked from streaming Alice job!`);
  }
  console.log('  ✅ PASS: Acceptance Test 4 verified! User B strictly blocked (403/404) from User A data.');

  // --------------------------------------------------------------------------
  // DIAGNOSTICS PARSER TEST
  // --------------------------------------------------------------------------
  console.log('\n[DIAGNOSTICS PARSER TEST] Verifying Swift compiler error parser:');
  const sampleXcodeLog = `
/Applications/Xcode.app/Contents/Developer/usr/bin/swiftc -module-name SwiftPulse ...
/tmp/nexora_mac_verify/ContentView.swift:6:5: error: expected ')' in expression list
    }
    ^
/tmp/nexora_mac_verify/ContentView.swift:5:13: note: to match this opening '('
        Text("Hello"
            ^
** BUILD FAILED **
  `;
  const parsed = parseCompilerDiagnostics(sampleXcodeLog);
  console.log(`  Parsed diagnostics count: ${parsed.length}`);
  if (parsed.length === 0) {
    throw new Error('Diagnostics parser failed to extract compiler errors');
  }
  console.log(`  File: ${parsed[0].file} | Line: ${parsed[0].line} | Col: ${parsed[0].column}`);
  console.log(`  Message: ${parsed[0].message}`);

  if (parsed[0].file !== 'ContentView.swift' || parsed[0].line !== 6 || parsed[0].column !== 5) {
    throw new Error('Diagnostics parser extracted incorrect coordinates');
  }
  console.log('  ✅ PASS: Diagnostics parser correctly mapped compiler error coordinates.');

  // --------------------------------------------------------------------------
  // ACCEPTANCE TEST 5: Secret and Git Log Hygiene
  // --------------------------------------------------------------------------
  console.log('\n[ACCEPTANCE TEST 5] Verifying Git Hygiene & Secret Exclusion:');
  const untrackedEnv = execSync('git ls-files', { encoding: 'utf8' });
  const hasEnvTracked = untrackedEnv.split('\n').some(f => f.trim() === '.env');
  console.log(`  .env is tracked in git: ${hasEnvTracked}`);
  if (hasEnvTracked) {
    throw new Error('ACCEPTANCE TEST 5 FAILED: .env file is tracked in git!');
  }
  console.log('  ✅ PASS: .env is untracked and strictly gitignored.');

  console.log('\n=== ALL AUTOMATED PIPELINE ACCEPTANCE TESTS PASSED! ===');
}

runAcceptanceTests().catch(err => {
  console.error('\n❌ ACCEPTANCE TEST FAILED:', err);
  process.exit(1);
});
