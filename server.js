/* =====================================================
   AutiCure - Backend Infrastructure & API Service
   Serves existing frontend & coordinates Hindsight + Shared AI
   ===================================================== */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const hindsightService = require('./services/hindsightService');
const permissionLayer = require('./services/permissionLayer');
const aiService = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve public directory and root files so existing AutiCure works seamlessly
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

// -----------------------------------------------------
// 1. HEALTH & CONNECTIVITY
// -----------------------------------------------------
app.get('/api/health', async (req, res) => {
  const hindsightHealth = await hindsightService.checkHealth();
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    hindsight: hindsightHealth,
    llmConfigured: Boolean(process.env.LLM_API_KEY)
  });
});

// -----------------------------------------------------
// 2. UNIFIED EVENT INGESTION PIPELINE (HINDSIGHT RETAIN)
// -----------------------------------------------------
app.post('/api/events/ingest', async (req, res) => {
  try {
    const { childId, role, eventType, content, source, metadata = {} } = req.body;

    if (!childId || !role || !content) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: childId, role, content.'
      });
    }

    // Permission check: is role allowed for this child?
    const auth = permissionLayer.validateAccess(role, childId);
    if (!auth.authorized) {
      return res.status(403).json({ success: false, error: auth.error });
    }

    // Assign default access scope if not provided
    const accessScope = metadata.accessScope || permissionLayer.getDefaultAccessScope(role, eventType);

    const eventPayload = {
      role,
      eventType: eventType || 'general_observation',
      source: source || auth.roleName,
      timestamp: metadata.timestamp || new Date().toISOString(),
      accessScope
    };

    // Execute real Hindsight Retain
    const retainResult = await hindsightService.retain(childId, content, eventPayload);

    res.json({
      success: true,
      message: 'Support event successfully retained in Hindsight child memory bank.',
      retainResult
    });
  } catch (err) {
    console.error('[Event Ingestion Error]:', err.message);
    res.status(503).json({
      success: false,
      error: err.message || 'Failed to retain event in Hindsight.'
    });
  }
});

// -----------------------------------------------------
// 3. ROLE-SPECIFIC CONVERSATIONAL AI (SHARED AI SERVICE)
// -----------------------------------------------------
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { role, childId, query } = req.body;

    if (!role || !childId || !query) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: role, childId, query.'
      });
    }

    const result = await aiService.processChat({ role, childId, query });
    res.json(result);
  } catch (err) {
    console.error('[AI Chat Error]:', err.message);
    const isAuthError = err.message.includes('Permission Denied') || err.message.includes('Invalid or unrecognized stakeholder role');
    const status = isAuthError ? 403 : 500;
    res.status(status).json({
      success: false,
      error: err.message || 'Failed to process AI chat request.'
    });
  }
});

// -----------------------------------------------------
// 4. MEMORY RECALL ENDPOINT (TRANSPARENCY & VERIFICATION)
// -----------------------------------------------------
app.post('/api/ai/recall', async (req, res) => {
  try {
    const { role, childId, query } = req.body;

    if (!role || !childId || !query) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: role, childId, query.'
      });
    }

    const auth = permissionLayer.validateAccess(role, childId);
    if (!auth.authorized) {
      return res.status(403).json({ success: false, error: auth.error });
    }

    const rawRecall = await hindsightService.recall(childId, query);
    const filteredMemories = permissionLayer.filterMemoriesForRole(rawRecall.memories, role);

    res.json({
      success: true,
      childId,
      role,
      bankId: rawRecall.bankId,
      totalRecalled: rawRecall.count,
      authorizedCount: filteredMemories.length,
      memories: filteredMemories
    });
  } catch (err) {
    console.error('[AI Recall Error]:', err.message);
    res.status(503).json({
      success: false,
      error: err.message || 'Hindsight recall unavailable.'
    });
  }
});

// -----------------------------------------------------
// 5. THERAPIST: 14-DAY STUDENT CLINICAL BRIEFING
// -----------------------------------------------------
app.post('/api/ai/brief', async (req, res) => {
  try {
    const { childId } = req.body;
    if (!childId) {
      return res.status(400).json({ success: false, error: 'childId is required.' });
    }

    const brief = await aiService.briefStudent({ childId });
    res.json(brief);
  } catch (err) {
    console.error('[Therapist Brief Error]:', err.message);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate clinical briefing.'
    });
  }
});

// -----------------------------------------------------
// 6. THERAPIST: AI-DRAFTED PROGRESS REPORT
// -----------------------------------------------------
app.post('/api/ai/draft-report', async (req, res) => {
  try {
    const { childId } = req.body;
    if (!childId) {
      return res.status(400).json({ success: false, error: 'childId is required.' });
    }

    const report = await aiService.draftProgressReport({ childId });
    res.json(report);
  } catch (err) {
    console.error('[Draft Report Error]:', err.message);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate draft progress report.'
    });
  }
});

// -----------------------------------------------------
// 7. HINDSIGHT REFLECTION SYNTHESIS
// -----------------------------------------------------
app.post('/api/ai/reflect', async (req, res) => {
  try {
    const { childId, query = 'Identify recurring behavioral patterns and effective calming strategies' } = req.body;
    if (!childId) {
      return res.status(400).json({ success: false, error: 'childId is required.' });
    }

    const reflection = await hindsightService.reflect(childId, query);
    res.json(reflection);
  } catch (err) {
    console.error('[Reflect Error]:', err.message);
    res.status(503).json({
      success: false,
      error: err.message || 'Hindsight reflection unavailable.'
    });
  }
});

// Fallback to index.html for SPA/static routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`=====================================================`);
    console.log(`AutiCure Platform with Hindsight AI System Running`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log(`Hindsight Base: ${process.env.HINDSIGHT_BASE_URL || 'https://api.hindsight.vectorize.io'}`);
    console.log(`Hindsight Configured: ${Boolean(process.env.HINDSIGHT_API_KEY)}`);
    console.log(`=====================================================`);
  });
}

module.exports = app;
