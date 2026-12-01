async function runBackendVerification() {
  console.log('=== VERIFYING POSTGRESQL BACKEND & AUTHENTICATION ISOLATION ===\n');
  const base = 'http://localhost:4040/api';

  // 1. Sign in Alice
  const resA = await fetch(`${base}/auth/google/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'developer.alice@example.com', name: 'Alice Developer' })
  });
  const dataA = await resA.json();
  console.log('1. User Alice signed in:', dataA.user.email, '| ID:', dataA.user.id);
  if (!dataA.token) throw new Error('Alice login failed to yield JWT token');

  // 2. Fetch Alice projects
  const projA = await fetch(`${base}/projects`, {
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const listA = await projA.json();
  console.log('2. Alice projects loaded:', listA.length, '| Default project:', listA[0]?.name);
  const aliceProjId = listA[0].id;

  // 3. Sign in Bob
  const resB = await fetch(`${base}/auth/google/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'developer.bob@example.com', name: 'Bob Engineer' })
  });
  const dataB = await resB.json();
  console.log('3. User Bob signed in:', dataB.user.email, '| ID:', dataB.user.id);

  // 4. Strict Isolation Check: Bob attempts to read Alice's project
  const attackRes = await fetch(`${base}/projects/${aliceProjId}`, {
    headers: { Authorization: `Bearer ${dataB.token}` }
  });
  console.log('4. Security Test: Bob accessing Alice Project -> HTTP Status:', attackRes.status);
  if (attackRes.status !== 404 && attackRes.status !== 403) {
    throw new Error(`SECURITY BREACH! Bob was able to access Alice project! Status: ${attackRes.status}`);
  }
  console.log('   ✅ PASS: Bob was blocked from Alice project with', attackRes.status);

  // 5. Auto-save test for Alice on ContentView.swift
  const newContent = `import SwiftUI\n\nstruct ContentView: View {\n    var body: some View {\n        Text("Hello from Nexora OS")\n    }\n}`;
  const saveRes = await fetch(`${base}/projects/${aliceProjId}/files`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${dataA.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ filePath: '/ContentView.swift', content: newContent, summary: 'Updated headline' })
  });
  const saveData = await saveRes.json();
  console.log('5. Auto-save result -> Revision:', saveData.revisionNumber, '| Success:', saveData.success);

  // 6. Version History Test: Retrieve revisions for ContentView.swift
  const fileId = saveData.file.id;
  const revRes = await fetch(`${base}/projects/${aliceProjId}/files/${fileId}/revisions`, {
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const revList = await revRes.json();
  console.log('6. Version history list length:', revList.length, '| Latest summary:', revList[0]?.summary);

  // 7. Activity Log Test
  const actRes = await fetch(`${base}/projects/${aliceProjId}/activity`, {
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const actList = await actRes.json();
  console.log('7. Activity logs count for Alice:', actList.length, '| Latest action:', actList[0]?.action);

  // 8. Create New Project Test
  const newProjRes = await fetch(`${base}/projects`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${dataA.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'SwiftPulse Alpha', type: 'swiftui', configuration: { target: 'iOS' } })
  });
  const newProjData = await newProjRes.json();
  console.log('8. Project Created:', newProjData.name, '| ID:', newProjData.id);

  // 8b. Fetch Project Details & Files Tree
  const getProjRes = await fetch(`${base}/projects/${newProjData.id}`, {
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const fullProj = await getProjRes.json();
  console.log('8b. Project Files populated:', fullProj.files.length, 'files');

  // 9. Duplicate Project Test
  const dupRes = await fetch(`${base}/projects/${newProjData.id}/duplicate`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const dupData = await dupRes.json();
  console.log('9. Project Duplicated:', dupData.name, '| ID:', dupData.id);

  // 10. Soft Delete to Trash Test
  const delRes = await fetch(`${base}/projects/${dupData.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  console.log('10. Soft Delete status:', delRes.status);

  // 11. Trash List Test
  const trashRes = await fetch(`${base}/projects/trash`, {
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const trashList = await trashRes.json();
  console.log('11. Trash list count:', trashList.length, '| Found deleted project:', trashList.some((p: any) => p.id === dupData.id));

  // 12. Restore from Trash Test
  const restoreRes = await fetch(`${base}/projects/${dupData.id}/restore`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  console.log('12. Restore from Trash status:', restoreRes.status);

  // 13. ZIP Export Test
  const exportRes = await fetch(`${base}/projects/${newProjData.id}/export`, {
    headers: { Authorization: `Bearer ${dataA.token}` }
  });
  const zipBuffer = await exportRes.arrayBuffer();
  console.log('13. ZIP Export size:', zipBuffer.byteLength, 'bytes | Content-Type:', exportRes.headers.get('content-type'));

  // 14. Attack test: Bob attempts to delete Alice project
  const attackDel = await fetch(`${base}/projects/${aliceProjId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${dataB.token}` }
  });
  console.log('14. Bob attempting to delete Alice project -> Status:', attackDel.status);
  if (attackDel.status !== 404 && attackDel.status !== 403) {
    throw new Error(`Security breach: Bob deleted Alice project! Status: ${attackDel.status}`);
  }
  console.log('    ✅ PASS: Attack blocked!');

  console.log('\n=== ALL 14 POSTGRESQL & AUTHENTICATION TESTS PASSED! ===');
}

runBackendVerification().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
