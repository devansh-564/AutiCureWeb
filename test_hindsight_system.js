/* =====================================================
   AutiCure - Automated Cross-Portal Verification Suite
   ===================================================== */

const http = require('http');
const app = require('./server');

const TEST_PORT = 3099;
let server;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: 'localhost',
        port: TEST_PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {})
        }
      },
      (res) => {
        let resBody = '';
        res.on('data', chunk => (resBody += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(resBody);
            resolve({ status: res.statusCode, body: parsed, raw: resBody });
          } catch (e) {
            resolve({ status: res.statusCode, raw: resBody });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING AUTICURE HINDSIGHT VERIFICATION SUITE ---');
  let passed = 0;
  let total = 0;

  function assert(condition, name) {
    total++;
    if (condition) {
      console.log(`  ✓ PASS: ${name}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${name}`);
      process.exitCode = 1;
    }
  }

  server = app.listen(TEST_PORT, async () => {
    try {
      // Test 1: Static frontend assets are served
      const staticRes = await request('GET', '/');
      assert(staticRes.status === 200 && staticRes.raw.includes('AutiCure'), 'Express serves index.html with AutiCure branding');

      const cssRes = await request('GET', '/public/ai-assistant.css');
      assert(cssRes.status === 200 && cssRes.raw.includes('ai-modal-overlay'), 'Additive ai-assistant.css is served');

      const jsRes = await request('GET', '/public/ai-assistant.js');
      assert(jsRes.status === 200 && jsRes.raw.includes('openAiAssistant'), 'Additive ai-assistant.js is served');

      // Test 2: Health endpoint
      const healthRes = await request('GET', '/api/health');
      assert(healthRes.status === 200 && healthRes.body.status === 'ok', 'Health endpoint reports status: ok');

      // Test 3: Permission Layer - Role & Child Authorization
      // Parent attempting to access Ava (DEMO-B) -> Forbidden
      const unauthorizedParentRes = await request('POST', '/api/ai/chat', {
        role: 'parent',
        childId: 'DEMO-B',
        query: 'How is Ava doing?'
      });
      assert(unauthorizedParentRes.status === 403 && unauthorizedParentRes.body.error.includes('Permission Denied'), 'Parent cannot access Ava (DEMO-B) - 403 Forbidden');

      // Caregiver authorized for Liam (DEMO-A) & Ava (DEMO-B), but unauthorized for Noah (DEMO-C)
      const unauthorizedCaregiverRes = await request('POST', '/api/ai/chat', {
        role: 'caregiver',
        childId: 'DEMO-C',
        query: 'Check shift'
      });
      assert(unauthorizedCaregiverRes.status === 403 && unauthorizedCaregiverRes.body.error.includes('Permission Denied'), 'Caregiver cannot access Noah (DEMO-C) - 403 Forbidden');

      // Invalid Role
      const invalidRoleRes = await request('POST', '/api/ai/chat', {
        role: 'hacker',
        childId: 'DEMO-A',
        query: 'test'
      });
      assert(invalidRoleRes.status === 403, 'Unrecognized role rejected with 403');

      // Test 4: Missing Parameters Validation
      const badReqRes = await request('POST', '/api/events/ingest', { childId: 'DEMO-A' });
      assert(badReqRes.status === 400 && badReqRes.body.error.includes('Missing required fields'), 'Ingest without role/content rejected with 400 Bad Request');

      // Test 5: Child Memory Bank Isolation Construction
      const hindsightService = require('./services/hindsightService');
      assert(hindsightService.getBankId('DEMO-A') === 'auticure-child-DEMO-A', 'Liam maps strictly to auticure-child-DEMO-A');
      assert(hindsightService.getBankId('DEMO-B') === 'auticure-child-DEMO-B', 'Ava maps strictly to auticure-child-DEMO-B');
      assert(hindsightService.getBankId('DEMO-C') === 'auticure-child-DEMO-C', 'Noah maps strictly to auticure-child-DEMO-C');
      assert(hindsightService.getBankId('DEMO-D') === 'auticure-child-DEMO-D', 'Maya maps strictly to auticure-child-DEMO-D');
      
      let threwOnInvalid = false;
      try {
        hindsightService.getBankId('RANDOM-CHILD');
      } catch (e) {
        threwOnInvalid = true;
      }
      assert(threwOnInvalid, 'Server throws on unauthorized child bank construction attempt');

      // Test 6: Therapist Briefing endpoint
      const briefRes = await request('POST', '/api/ai/brief', { childId: 'DEMO-A' });
      assert(briefRes.status === 200 && briefRes.body.briefing.includes('AI-DRAFT — REQUIRES THERAPIST REVIEW'), 'Therapist briefing includes required clinical disclaimer');

      // Test 7: Therapist Draft Progress Report endpoint
      const reportRes = await request('POST', '/api/ai/draft-report', { childId: 'DEMO-A' });
      assert(reportRes.status === 200 && reportRes.body.draftReport.includes('AI-DRAFT — REQUIRES THERAPIST REVIEW'), 'Draft Progress Report includes review watermark');

      // Test 8: Parent AI Chat for Liam
      const chatRes = await request('POST', '/api/ai/chat', {
        role: 'parent',
        childId: 'DEMO-A',
        query: 'What routine is scheduled for Liam today?'
      });
      assert(chatRes.status === 200 && chatRes.body.success === true, 'Parent AI Care Assistant chat succeeds for Liam (DEMO-A)');

      // Test 9: Honest Error Reporting when unconfigured
      // Test retain without API key gives truthful 503 instead of pretending success
      const retainNoKeyRes = await request('POST', '/api/events/ingest', {
        childId: 'DEMO-A',
        role: 'parent',
        content: 'Test observation'
      });
      assert(retainNoKeyRes.status === 503 && retainNoKeyRes.body.error.includes('Hindsight API key not configured'), 'Honest error reported when Hindsight API key is missing (Zero Fake Mocks)');

      console.log(`\n--- TEST RESULTS: ${passed}/${total} PASSED ---`);
      server.close();
      if (passed === total) {
        process.exit(0);
      } else {
        process.exit(1);
      }
    } catch (err) {
      console.error('Fatal test error:', err);
      if (server) server.close();
      process.exit(1);
    }
  });
}

runTests();
