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
const niepidAssessment = require('./public/niepid-assessment');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.set('trust proxy', 1);
const { guard, hideFiles } = require('./services/guard');
app.use(hideFiles);
app.use(['/api/ai', '/api/events'], guard);
app.post('/api/summary', guard, require('./services/summary'));

// Serve public directory and root files so existing AutiCure works seamlessly
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/vendor/marked', express.static(path.join(__dirname, 'node_modules/marked/lib')));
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
// 2. PUBLIC ECOSYSTEM JOIN REQUEST (VALIDATION ONLY)
// -----------------------------------------------------
app.post('/api/join', (req, res) => {
  const body = req.body;
  const allowedRoles = new Set(['parent', 'therapist', 'educator', 'caregiver', 'partner']);

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ success: false, error: 'Invalid request data.' });
  }

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const role = typeof body.role === 'string' ? body.role : '';
  const phone = body.phone === undefined ? '' : body.phone;
  const message = body.message === undefined ? '' : body.message;

  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ success: false, error: 'Enter a name between 2 and 120 characters.' });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Enter a valid email address.' });
  }
  if (!allowedRoles.has(role)) {
    return res.status(400).json({ success: false, error: 'Select a valid primary role.' });
  }
  if (typeof phone !== 'string' || phone.length > 30 || (phone && !/^[+()\d\s.-]+$/.test(phone))) {
    return res.status(400).json({ success: false, error: 'Enter a valid phone number.' });
  }
  if (typeof message !== 'string' || message.length > 2000) {
    return res.status(400).json({ success: false, error: 'The message must be 2,000 characters or fewer.' });
  }

  const roleFieldLimits = {
    parent: {
      childAgeOrDateOfBirth: 40,
      primaryDevelopmentArea: 300
    },
    therapist: { specialization: 160, rciNumber: 80 },
    educator: { schoolOrInstitution: 160 },
    caregiver: { experienceYears: 40 },
    partner: { institutionName: 160 }
  };

  for (const [field, maxLength] of Object.entries(roleFieldLimits[role])) {
    const value = body[field];
    if (value !== undefined && (typeof value !== 'string' || value.length > maxLength)) {
      return res.status(400).json({ success: false, error: 'One or more form fields are invalid or too long.' });
    }
  }

  if (role === 'parent') {
    if (body.parentConsent !== true) {
      return res.status(400).json({ success: false, error: 'Parent or guardian consent is required to submit child details.' });
    }
  }

  res.set('Cache-Control', 'no-store');
  return res.status(202).json({
    success: true,
    received: true,
    stored: false,
    message: 'Your request reached the server, but registration details are not saved. Registration is not complete.'
  });
});

// Child and specialist portals are separate workflows. Records remain disabled
// until protected persistent storage and authenticated accounts are configured.
const parentDetailLimits = {
  childDateOfBirthOrAge: 40,
  sex: 30,
  parentName: 120,
  familyHistory: 1500,
  familyOrDevelopmentalConcerns: 1500,
  prenatalHistory: 1500,
  birthAndNeonatalHistory: 1500,
  postnatalHistory: 1500,
  communicationConcerns: 1500,
  learningConcerns: 1500,
  sensoryConcerns: 1500,
  physicalOrMobilityConcerns: 1500,
  schoolConcerns: 1500,
  activitiesFoundDifficult: 1500,
  additionalInformation: 2000
};
const parentMilestoneFields = new Set([
  'respondingToName', 'smiling', 'holdingHead', 'sitting', 'standing',
  'walking', 'firstWords', 'phrases', 'eating', 'drinking', 'toileting'
]);
const milestoneAnswers = new Set(['yes', 'no', 'unknown', 'prefer_not']);
const assessmentSections = {
  special_education: [
    'general_information', 'presenting_complaints', 'family_history',
    'prenatal_history', 'natal_neonatal_history', 'postnatal_history',
    'feeding_history', 'development_history', 'school_history',
    'occupational_history', 'behaviour_problems', 'sensory_function',
    'motor_function', 'self_help_skills', 'cognitive_skills',
    'functional_academics', 'concept_formation', 'socialization',
    'prevocational_domestic_skills', 'interests_abilities', 'recommendations'
  ],
  physiotherapist: [
    'general_information', 'presenting_complaints',
    'prenatal_natal_postnatal_history', 'developmental_reflexes',
    'functional_activities', 'muscle_tone', 'muscle_power',
    'nutritional_status_muscles', 'involuntary_movements', 'reflexes',
    'tightness_deformity_contractures', 'joint_range_motion', 'posture',
    'gait', 'provisional_diagnosis', 'treatment_recommendations'
  ],
  speech_language: [
    'general_information', 'presenting_complaints',
    'prenatal_natal_postnatal_history', 'speech_mechanism', 'hearing',
    'developmental_milestones', 'pre_word_development', 'speech_aspects',
    'fluency_aspects', 'phonological_aspects', 'language_input_aspects',
    'language_aspects', 'language_structures', 'usage_language',
    'play_development_stages', 'social_skills_behavioural_problems',
    'clinical_impression', 'speech_language_intervention_programme'
  ]
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function fieldsWithinLimits(fields, limits) {
  return isPlainObject(fields) && Object.entries(fields).every(([key, value]) =>
    Object.hasOwn(limits, key) && typeof value === 'string' && value.length <= limits[key]
  );
}

// Public values only. Never return the secret key here.
app.get('/api/public-config', (req, res) => {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!url || !key) return res.status(503).json({ error: 'Supabase is not configured.' });
  res.json({ url, key });
});

app.get('/child-details', (req, res) => {
  res.sendFile(path.join(__dirname, 'child-details.html'));
});

app.get(['/assessments/special-education', '/assessments/physiotherapy', '/assessments/speech-language'], (req, res) => {
  res.sendFile(path.join(__dirname, 'child-details.html'));
});

app.post('/api/child-details', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const body = req.body;
  if (!isPlainObject(body) || body.consent !== true || typeof body.childId !== 'string') {
    return res.status(400).json({ success: false, stored: false, error: 'Valid child details and parent consent are required.' });
  }

  const auth = permissionLayer.validateAccess('parent', body.childId);
  if (!auth.authorized) {
    return res.status(403).json({ success: false, stored: false, error: auth.error });
  }

  const allowedKeys = new Set(['childId', 'consent', ...Object.keys(parentDetailLimits), 'milestones']);
  if (Object.keys(body).some(key => !allowedKeys.has(key)) ||
      !fieldsWithinLimits(Object.fromEntries(Object.entries(body).filter(([key]) => key !== 'childId' && key !== 'consent' && key !== 'milestones')), parentDetailLimits)) {
    return res.status(400).json({ success: false, stored: false, error: 'One or more parent-reported fields are invalid.' });
  }

  if (['parentName'].some(field =>
    typeof body[field] !== 'string' || !body[field].trim()
  )) {
    return res.status(400).json({ success: false, stored: false, error: 'Parent or guardian name is required.' });
  }

  if (!isPlainObject(body.milestones) ||
      Object.entries(body.milestones).some(([key, value]) => !parentMilestoneFields.has(key) || !milestoneAnswers.has(value))) {
    return res.status(400).json({ success: false, stored: false, error: 'One or more developmental milestone answers are invalid.' });
  }

  return res.status(503).json({
    success: false,
    stored: false,
    error: 'Child detail storage is not configured. No information was saved or sent to Hindsight.'
  });
});

app.post('/api/assessments/:assessmentRole', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const assessmentRole = req.params.assessmentRole;
  const body = req.body;
  const validSections = assessmentSections[assessmentRole];
  if (!validSections || !isPlainObject(body) || body.consent !== true || typeof body.childId !== 'string' ||
      !isPlainObject(body.responses) ||
      Object.keys(body.responses).some(section => !validSections.includes(section)) ||
      Object.values(body.responses).some(value => typeof value !== 'string' || value.length > 2000) ||
      (body.candidateChildName !== undefined &&
        (typeof body.candidateChildName !== 'string' || body.candidateChildName.length > 120)) ||
      (body.candidateAge !== undefined &&
        (typeof body.candidateAge !== 'string' || body.candidateAge.length > 40))) {
    return res.status(400).json({ success: false, stored: false, error: 'Assessment type, consent, child, or responses are invalid.' });
  }

  const auth = permissionLayer.validateAssessmentAccess(assessmentRole, body.childId);
  if (!auth.authorized) {
    return res.status(403).json({ success: false, stored: false, error: auth.error });
  }

  if (assessmentRole === 'special_education' &&
      !niepidAssessment.evaluate(body.niepidScores).valid) {
    return res.status(400).json({ success: false, stored: false, error: 'All ten prototype scoring values must be valid before submitting this assessment.' });
  }
  if (assessmentRole !== 'special_education' && body.niepidScores !== undefined) {
    return res.status(400).json({ success: false, stored: false, error: 'Prototype scoring values are not accepted for this assessment type.' });
  }

  return res.status(503).json({
    success: false,
    stored: false,
    error: 'Protected assessment storage is not configured. No assessment was saved or sent to Hindsight.'
  });
});

// -----------------------------------------------------
// 3. UNIFIED EVENT INGESTION PIPELINE (HINDSIGHT RETAIN)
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
// 4. ROLE-SPECIFIC CONVERSATIONAL AI (SHARED AI SERVICE)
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
// 5. MEMORY RECALL ENDPOINT (TRANSPARENCY & VERIFICATION)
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
// 6. THERAPIST: 14-DAY STUDENT CLINICAL BRIEFING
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
// 7. THERAPIST: AI-DRAFTED PROGRESS REPORT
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
// 8. HINDSIGHT REFLECTION SYNTHESIS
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
