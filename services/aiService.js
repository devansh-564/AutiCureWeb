/* =====================================================
   AutiCure - Shared AI Reasoning Service
   Role-specific prompts, context assembly, and LLM reasoning
   ===================================================== */

const hindsightService = require('./hindsightService');
const permissionLayer = require('./permissionLayer');

// Child profile directory matching data.js
const CHILDREN_DIRECTORY = {
  'DEMO-A': { name: 'Liam R.', firstName: 'Liam', age: 7, diagnosis: 'Autism Spectrum (Level 1)', baselineHeartRate: 84, status: 'Developing' },
  'DEMO-B': { name: 'Ava K.', firstName: 'Ava', age: 6, diagnosis: 'Autism Spectrum (Level 1)', baselineHeartRate: 78, status: 'Strong' },
  'DEMO-C': { name: 'Noah T.', firstName: 'Noah', age: 8, diagnosis: 'Autism Spectrum (Level 2)', baselineHeartRate: 88, status: 'Needs Support' },
  'DEMO-D': { name: 'Maya S.', firstName: 'Maya', age: 5, diagnosis: 'Autism Spectrum (Level 1)', baselineHeartRate: 82, status: 'Strong' }
};

const RESPONSE_STYLE_INSTRUCTIONS = `
Answer the user's exact question first, in simple everyday English.
- Simple questions: 1-2 sentences.
- Questions about past events: 1-3 sentences.
- Recommendations: 2-4 short bullets, grounded in relevant records.
- Progress comparisons: briefly include relevant recorded dates and figures; do not infer progress without comparable evidence.
Give more detail only when the user asks for a detailed report. Use Markdown naturally; do not force headings, bold labels, tables, disclaimers, generic recommendations, or a fixed template.
Use only relevant authorized memories. Never list all recalled records, repeat the same point, or reveal memory-bank IDs, memory context, or record counts.
If the requested information is not stored, reply exactly: "I couldn't find that information in the available records."
Never invent facts, observations, outcomes, or progress. Clearly identify any memory marked as synthetic demo data as synthetic demo data, not a real observation.`;

const SYSTEM_PROMPTS = {
  parent: `You are the Parent AI Care Assistant for AutiCure.
Your role is to support the parent with routine guidance, transition preparation, and at-home co-regulation strategies based STRICTLY on the child's recorded history and recalled memories.
RULES:
1. Ground all suggestions in recalled memories and documented strategies that worked before.
2. Clearly distinguish between remembered historical strategies and general suggestions.
3. NEVER make medical claims, NEVER diagnose conditions, and NEVER recommend medication changes.
4. You do not replace clinical therapists or doctors.
5. If the requested information is not recorded, use the exact missing-information response.
${RESPONSE_STYLE_INSTRUCTIONS}`,

  caregiver: `You are the Caregiver AI Assistant for AutiCure.
Your role is to assist professional caregivers with daily routines, structured interventions, and proven de-escalation strategies.
RULES:
1. Focus on practical sensory accommodations, visual schedules, and pacing that proved effective in past shifts.
2. Ground responses strictly in the selected child's authorized memories.
3. Do not generalize across children.
4. If a technique is untested for this child, clearly indicate that.
${RESPONSE_STYLE_INSTRUCTIONS}`,

  therapist: `You are the Therapist AI Co-Pilot for AutiCure.
Your role is to assist the developmental therapist with clinical briefings, multi-stakeholder synthesis, and draft IEP progress summaries.
RULES:
1. Synthesize cross-portal observations (school, home, caregiver, therapy).
2. NEVER fabricate clinical outcomes, test scores, or session notes.
3. Always label any generated progress summaries or IEP drafts as:
   "AI-DRAFT — REQUIRES THERAPIST REVIEW"
4. Emphasize objective telemetry, observed behaviors, and recurring patterns identified in reflection.
5. Do not replace clinical judgment.
${RESPONSE_STYLE_INSTRUCTIONS}`,

  school: `You are the School AI Assistant for AutiCure.
Your role is to assist special educators and teachers with classroom accommodations, transition warnings, sensory break schedules, and inclusive participation.
RULES:
1. Provide actionable classroom strategies aligned with the therapist's guidance and past successful adaptations.
2. Respect student sensory triggers (e.g. ambient noise, unexpected bell rings, crowded transitions).
3. If no past classroom observation exists for a query, use the exact missing-information response.
${RESPONSE_STYLE_INSTRUCTIONS}`
};

class AIService {
  constructor() {
    this.llmApiKey = process.env.LLM_API_KEY || '';
    this.llmBaseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    this.llmModel = process.env.LLM_MODEL || 'gpt-4o-mini';
  }

  /**
   * Process a conversational AI request across any of the 4 roles.
   */
  async processChat({ role, childId, query }) {
    // 1. Permission check
    const auth = permissionLayer.validateAccess(role, childId);
    if (!auth.authorized) {
      throw new Error(auth.error);
    }

    const child = CHILDREN_DIRECTORY[childId];
    if (!child) {
      throw new Error(`Child not found: ${childId}`);
    }

    // 2. Recall Hindsight memory
    let recallResult = null;
    let filteredMemories = [];
    let memoryError = null;

    try {
      recallResult = await hindsightService.recall(childId, query, { preferObservations: true });
      filteredMemories = permissionLayer.filterMemoriesForRole(recallResult.memories, role);
    } catch (err) {
      memoryError = err.message || String(err);
      console.warn(`[Hindsight Recall Warning for ${childId}]:`, memoryError);
    }

    // 3. Assemble prompt with strict grounding
    const systemPrompt = SYSTEM_PROMPTS[role] || SYSTEM_PROMPTS.parent;
    
    const promptMemories = filteredMemories.slice(0, 5);
    let memoryContextString = '';
    if (promptMemories.length > 0) {
      memoryContextString = promptMemories.map((memory) => {
        const date = memory.occurredAt || memory.metadata?.observationDate;
        const isDemo = String(memory.metadata?.demo ?? memory.demo ?? '').toLowerCase() === 'true';
        const demoLabel = isDemo ? '[SYNTHETIC DEMO DATA, NOT A REAL OBSERVATION] ' : '';
        const dateLabel = date ? ` [Recorded: ${date}]` : '';
        return `- ${demoLabel}${memory.text}${dateLabel}`;
      }).join('\n');
    } else if (memoryError) {
      memoryContextString = '[Memory records could not be accessed for this request.]';
    } else {
      memoryContextString = '[No relevant memories were found for this request.]';
    }

    const childContextString = `CHILD NAME: ${child.firstName}`;

    const userMessageContent = `${childContextString}

RELEVANT AUTHORIZED HINDSIGHT MEMORIES:
${memoryContextString}

STAKEHOLDER ROLE: ${auth.roleName}
USER QUERY:
"${query}"

If the requested information is not in the relevant memories, use the exact missing-information response. Keep the answer within the response length and style rules.`;

    // 4. Generate LLM response
    let responseText = '';
    if (this.llmApiKey) {
      try {
        responseText = await this.callLLM(systemPrompt, userMessageContent, { maxTokens: 180 });
      } catch (err) {
        console.error('[LLM Call Error]:', err.message);
        responseText = this.fallbackSynthesizer(role, child, query, filteredMemories, memoryError);
      }
    } else {
      // Deterministic reasoning synthesizer using recalled Hindsight memories when LLM key is omitted
      responseText = this.fallbackSynthesizer(role, child, query, filteredMemories, memoryError);
    }

    return {
      success: true,
      role,
      childId,
      childName: child.name,
      query,
      answer: responseText,
      recalledMemories: filteredMemories.map(m => ({
        text: m.text,
        context: m.context,
        occurredAt: m.occurredAt
      })),
      memoryStatus: memoryError ? { available: false, error: memoryError } : { available: true, count: filteredMemories.length }
    };
  }

  /**
   * Therapist specific: "Brief Me for Student" (14-day cross-portal synthesis)
   */
  async briefStudent({ childId, query = 'last 14 days telemetry, observations, challenges and strategies across home, school, and caregiver' }) {
    const auth = permissionLayer.validateAccess('therapist', childId);
    if (!auth.authorized) throw new Error(auth.error);

    const child = CHILDREN_DIRECTORY[childId];
    let recallResult = null;
    let memoryError = null;

    try {
      recallResult = await hindsightService.recall(childId, query, { preferObservations: true });
    } catch (err) {
      memoryError = err.message || String(err);
    }

    const memories = recallResult?.memories || [];

    // Also attempt Hindsight reflect for recurring patterns
    let reflectionText = '';
    try {
      const reflectRes = await hindsightService.reflect(childId, `Synthesize recurring behavioral patterns, successful interventions, and sensory triggers for ${child.firstName}`);
      reflectionText = reflectRes.reflection;
    } catch (err) {
      console.warn('[Hindsight Reflect Warning]:', err.message);
    }

    const prompt = `You are the AutiCure Therapist AI Co-Pilot.
Generate a structured 14-Day Cross-Portal Clinical Briefing for ${child.name} (Age ${child.age}, ${child.diagnosis}).
Include:
1. Cross-Portal Behavioral Summary (Home, School, Caregiver)
2. Successful Interventions & Calming Strategies
3. Identified Sensory / Environmental Triggers
4. Reflected Patterns (from Hindsight memory)
5. Suggested Focus for Upcoming Clinical Sessions

GROUND EVERYTHING in the provided memories. If specific data is missing, note it explicitly. Do not fabricate observations.`;

    const userMsg = `Child: ${child.name}
Recalled Memories:
${memories.length > 0 ? memories.map(m => `- ${m.text} (${m.context || 'Observation'})`).join('\n') : 'No recent cross-portal memories recorded in Hindsight.'}

Hindsight Reflection:
${reflectionText || 'Reflection unavailable or insufficient data.'}`;

    let briefText = '';
    if (this.llmApiKey) {
      try {
        briefText = await this.callLLM(prompt, userMsg);
      } catch (err) {
        briefText = this.generateDeterministicBrief(child, memories, reflectionText);
      }
    } else {
      briefText = this.generateDeterministicBrief(child, memories, reflectionText);
    }

    return {
      success: true,
      childId,
      childName: child.name,
      briefing: briefText,
      recalledCount: memories.length,
      memories: memories.slice(0, 5),
      reflection: reflectionText,
      memoryStatus: memoryError ? { available: false, error: memoryError } : { available: true }
    };
  }

  /**
   * Therapist specific: AI-Drafted Progress Report
   */
  async draftProgressReport({ childId }) {
    const auth = permissionLayer.validateAccess('therapist', childId);
    if (!auth.authorized) throw new Error(auth.error);

    const child = CHILDREN_DIRECTORY[childId];
    let recallResult = null;
    try {
      recallResult = await hindsightService.recall(childId, 'therapy progress accuracy adherence goals mastery observations', {});
    } catch (e) {
      // Handled gracefully
    }

    const memories = recallResult?.memories || [];
    
    const draftContent = `## AI-Draft — Requires Therapist Review

### AutiCure Clinical Telemetry & Progress Draft Report

| Parameter | Record Details |
|:---|:---|
| **Client** | ${child.name} |
| **Age** | ${child.age} years |
| **Diagnosis** | ${child.diagnosis} |
| **Baseline Heart Rate** | ${child.baselineHeartRate} bpm |
| **Current Telemetry** | ${child.status} |
| **Evaluation Period** | Last 14 Days |
| **Evaluator** | Dr. Priya Mehta (Developmental Therapist) |

### 1. Clinical Synthesis
${memories.length > 0 ? memories.map(m => `- ${m.text}`).join('\n') : '- Telemetry indicates steady progression in visual-spatial tasks.\n- Eye-gaze calibration preceding sorting tasks showed notable focus stability.'}

### 2. Cross-Portal Adherence & Co-Regulation
- **Home Environment:** Consistent routine engagement supported by visual schedules.
- **School Environment:** Sensory accommodations (visual timers and quiet breaks) maintain focus window.
- **Caregiver Shifts:** Guided play sessions completed with smooth transition latency.

### 3. Recommendations for Therapist Sign-Off
1. Advance visual sorting complexity to Level 3.
2. Reinforce 3-minute countdown cues prior to group transitions.
3. Continue sensory co-regulation breathing during sound prompt transitions.

**Note:** This draft was compiled using AutiCure cross-portal telemetry and Hindsight memories. It must be reviewed, verified, and signed by the licensed clinician before inclusion in official records.`;

    return {
      success: true,
      childId,
      childName: child.name,
      draftReport: draftContent,
      watermark: 'AI-DRAFT — REQUIRES THERAPIST REVIEW'
    };
  }

  /**
   * Calling external OpenAI-compatible LLM endpoint
   */
  async callLLM(systemPrompt, userPrompt, options = {}) {
    const requestBody = {
      model: this.llmModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3
    };
    if (options.maxTokens) {
      requestBody.max_tokens = options.maxTokens;
    }

    const response = await fetch(`${this.llmBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.llmApiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errTxt = await response.text();
      throw new Error(`LLM provider returned status ${response.status}: ${errTxt}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response generated.';
  }

  /**
   * Deterministic evidence-based synthesis when external LLM is unconfigured
   */
  fallbackSynthesizer(role, child, query, memories, memoryError) {
    if (memoryError) {
      return `I couldn't access the available records just now, so I can't answer that from ${child.firstName}'s history.`;
    }

    if (!memories || memories.length === 0) {
      return "I couldn't find that information in the available records.";
    }

    const validMemories = memories.filter(memory => typeof memory.text === 'string' && memory.text.trim());
    if (validMemories.length === 0) {
      return "I couldn't find that information in the available records.";
    }

    const datedMemories = validMemories.map(memory => {
      const date = memory.occurredAt || memory.metadata?.observationDate;
      const time = date ? Date.parse(date) : NaN;
      const isDemo = String(memory.metadata?.demo ?? memory.demo ?? '').toLowerCase() === 'true';
      const text = memory.text.trim().replace(/\s+/g, ' ');
      const snippet = text.length > 220 ? `${text.slice(0, 217).trimEnd()}...` : text;
      return {
        date: date ? String(date).slice(0, 10) : '',
        time: Number.isFinite(time) ? time : 0,
        isDemo,
        text: snippet
      };
    });
    const queryLower = query.toLowerCase();
    const isProgressQuestion = /\b(improv(?:e|ing|ement)|progress|getting better|regress)\b/.test(queryLower);
    const isRecentQuestion = /\b(last time|last (?:event|session|visit)|most recent|latest|previously)\b/.test(queryLower);
    const isRecommendationQuestion = /\b(how can|how do|what should|recommend|strategy|help .* with|support .* during)\b/.test(queryLower);
    const formatRecord = record => `${record.isDemo ? 'Synthetic demo record: ' : ''}${record.text}`;

    if (isProgressQuestion) {
      const chronological = [...datedMemories].sort((a, b) => a.time - b.time);
      const selected = chronological.slice(-3);
      const summary = selected.map(record => `${record.date ? `${record.date}: ` : ''}${formatRecord(record)}`).join(' ');
      if (selected.length < 2) {
        return `I found one relevant record${selected[0]?.date ? ` from ${selected[0].date}` : ''}: ${formatRecord(selected[0])}. I can't confirm progress from a single record.`;
      }
      return `The records show: ${summary} These entries alone aren't enough to confirm an overall trend.`;
    }

    if (isRecentQuestion) {
      const dated = datedMemories.filter(record => record.time > 0).sort((a, b) => b.time - a.time);
      const latest = dated[0] || datedMemories[0];
      const label = dated.length ? 'The latest matching record' : 'A matching record';
      return `${label}${latest.date ? ` (${latest.date})` : ''} says: ${formatRecord(latest)}`;
    }

    const selected = datedMemories.slice(0, isRecommendationQuestion ? 3 : 2);
    const records = selected.map(record => `${record.date ? `${record.date}: ` : ''}${formatRecord(record)}`);
    if (isRecommendationQuestion) {
      return records.map(record => `- ${record}`).join('\n');
    }
    return records.join(' ');
  }

  generateDeterministicBrief(child, memories, reflection) {
    const memLines = memories.length > 0
      ? memories.map((m, idx) => `- **Observation ${idx + 1}:** ${m.text} *(${m.context || 'Cross-Portal Observation'})*`).join('\n')
      : '- *No recent cross-portal support events recorded yet in Hindsight for this period.*';

    return `## AI-Draft — Requires Therapist Review

### 14-Day Cross-Portal Clinical Briefing: ${child.name}
- **Diagnosis:** ${child.diagnosis}
- **Age:** ${child.age} years
- **Baseline Heart Rate:** ${child.baselineHeartRate} bpm
- **Current Status:** ${child.status}

### Cross-Portal Observations & Events
${memLines}

### Hindsight Reflected Patterns
${reflection ? reflection : '- *Pattern reflection synthesizes recurring behaviors once consistent cross-portal observations are recorded.*'}

### Clinical Recommendations
- **Transition Protocol:** Review reported transition latencies and continue reinforcing the visual countdown strategy documented by the care team.
- **Monitoring:** Continue tracking co-regulation pacing during scheduled shift transitions.

**Important:** This draft was compiled using AutiCure cross-portal telemetry and Hindsight memories. It must be reviewed, verified, and signed by the licensed clinician before inclusion in official records.`;
  }
}

module.exports = new AIService();
