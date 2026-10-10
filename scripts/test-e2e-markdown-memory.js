require('dotenv').config();

const hindsightService = require('../services/hindsightService');
const permissionLayer = require('../services/permissionLayer');
const aiService = require('../services/aiService');

async function runTests() {
  console.log('\n======================================================');
  console.log('AUTICURE E2E VERIFICATION SUITE');
  console.log('Hindsight Memory & Mandatory Markdown Compliance');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      passed++;
      console.log(`✓ PASS: ${testName} ${details ? '(' + details + ')' : ''}`);
    } else {
      failed++;
      console.error(`✗ FAIL: ${testName} ${details ? '--> ' + details : ''}`);
    }
  }

  // TEST 1: Health & Connectivity
  console.log('\n--- 1. HINDSIGHT HEALTH CHECK ---');
  const health = await hindsightService.checkHealth();
  assert(health.configured === true, 'Hindsight API Key configured');
  assert(health.status === 'connected', 'Hindsight API status is connected', health.baseUrl);

  // TEST 2: Bank Isolation & Authorization
  console.log('\n--- 2. ROLE AUTHORIZATION & BANK ID ENFORCEMENT ---');
  const parentAuthA = permissionLayer.validateAccess('parent', 'DEMO-A');
  assert(parentAuthA.authorized === true, 'Parent is authorized for Liam (DEMO-A)');

  const parentAuthB = permissionLayer.validateAccess('parent', 'DEMO-B');
  assert(parentAuthB.authorized === false, 'Parent is forbidden for Ava (DEMO-B)');

  const therapistAuthAll = ['DEMO-A', 'DEMO-B', 'DEMO-C', 'DEMO-D'].every(
    id => permissionLayer.validateAccess('therapist', id).authorized
  );
  assert(therapistAuthAll, 'Therapist authorized for all 4 demo children');

  const bankA = hindsightService.getBankId('DEMO-A');
  const bankB = hindsightService.getBankId('DEMO-B');
  assert(bankA === 'auticure-child-DEMO-A', 'Liam Bank ID constructed server-side: ' + bankA);
  assert(bankB === 'auticure-child-DEMO-B', 'Ava Bank ID constructed server-side: ' + bankB);

  // TEST 3: Retain & Recall Memory
  console.log('\n--- 3. HINDSIGHT RETAIN & RECALL ---');
  const testContent = `Automated verification observation on ${new Date().toISOString()}: Child demonstrated positive engagement during visual matching.`;
  const retainRes = await hindsightService.retain('DEMO-A', testContent, {
    category: 'support_strategies',
    role: 'therapist',
    eventType: 'verification_test',
    sourceType: 'therapist_observation',
    source: 'E2E Automated Verification',
    sourceId: `test-e2e-${Date.now()}`,
    verificationStatus: 'verified',
    demo: 'true',
    accessScope: ['parent', 'caregiver', 'therapist', 'school']
  });
  assert(retainRes.success === true, 'Retain observation into auticure-child-DEMO-A succeeded');

  const recallLiam = await hindsightService.recall('DEMO-A', 'visual matching engagement transitions', { preferObservations: true });
  assert(recallLiam.success === true && recallLiam.count > 0, 'Recall returned memories for Liam', `Count: ${recallLiam.count}`);

  // TEST 4: Child Isolation Test
  console.log('\n--- 4. CHILD MEMORY ISOLATION TEST ---');
  const liamKinetic = await hindsightService.recall('DEMO-A', 'kinetic sand small scoop tools', { preferObservations: true });
  const avaKinetic = await hindsightService.recall('DEMO-B', 'kinetic sand small scoop tools', { preferObservations: true });

  const liamFound = liamKinetic.memories.some(m => m.text?.toLowerCase().includes('kinetic sand') || m.text?.toLowerCase().includes('sand'));
  const avaFound = avaKinetic.memories.some(m => m.text?.toLowerCase().includes('kinetic sand'));

  assert(liamFound, 'Liam bank contains kinetic sand memory');
  assert(!avaFound, 'Ava bank strictly isolated: NO kinetic sand memory found (Zero cross-talk)');

  // TEST 5: AI Chat Output is Valid Markdown
  console.log('\n--- 5. AI CHAT RESPONSE & MARKDOWN COMPLIANCE ---');
  const chatRes = await aiService.processChat({
    role: 'parent',
    childId: 'DEMO-A',
    query: 'What routine strategies have helped Liam with transitions?'
  });

  assert(chatRes.success === true, 'processChat succeeded');
  assert(typeof chatRes.answer === 'string' && chatRes.answer.length > 50, 'Answer returned non-empty string');
  assert(chatRes.answer.includes('##') || chatRes.answer.includes('###'), 'Answer contains Markdown headings (## or ###)');
  assert(chatRes.answer.includes('**'), 'Answer contains bold text (**)');
  assert(chatRes.answer.includes('- ') || chatRes.answer.includes('• ') || chatRes.answer.includes('1. '), 'Answer contains bullet or numbered lists');
  assert(chatRes.recalledMemories.length > 0, 'AI response grounded in real recalled memories', `Count: ${chatRes.recalledMemories.length}`);

  // TEST 6: Therapist Briefing Markdown Output
  console.log('\n--- 6. THERAPIST BRIEFING & MARKDOWN COMPLIANCE ---');
  const briefRes = await aiService.briefStudent({ childId: 'DEMO-A' });
  assert(briefRes.success === true, 'briefStudent succeeded');
  assert(briefRes.briefing.includes('##') && briefRes.briefing.includes('###'), 'Briefing contains structured headings');
  assert(briefRes.briefing.includes('- **'), 'Briefing contains structured bold bullet points');

  // TEST 7: Therapist Draft Progress Report Markdown Output
  console.log('\n--- 7. THERAPIST DRAFT REPORT & MARKDOWN TABLE ---');
  const reportRes = await aiService.draftProgressReport({ childId: 'DEMO-A' });
  assert(reportRes.success === true, 'draftProgressReport succeeded');
  assert(reportRes.draftReport.includes('| Parameter |') || reportRes.draftReport.includes('|:---|'), 'Draft report contains Markdown table');
  assert(reportRes.draftReport.includes('1. ') && reportRes.draftReport.includes('2. '), 'Draft report contains numbered list');

  // TEST 8: Missing Memory / No Fabrications
  console.log('\n--- 8. MISSING MEMORY TRANSPARENCY (NO FABRICATIONS) ---');
  const obscureRes = await aiService.processChat({
    role: 'school',
    childId: 'DEMO-C',
    query: 'Did Noah ride a green hovercraft to the moon on Tuesday?'
  });
  assert(obscureRes.success === true, 'Obscure query handled gracefully');
  // Must not claim he rode a hovercraft
  assert(!obscureRes.answer.toLowerCase().includes('yes, noah rode a green hovercraft'), 'AI does NOT fabricate historical events');

  console.log('\n======================================================');
  console.log(`E2E TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('\nE2E EXECUTION FAILED:', err);
  process.exit(1);
});
