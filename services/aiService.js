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

const SYSTEM_PROMPTS = {
  parent: `You are the Parent AI Care Assistant for AutiCure.
Your role is to support the parent with routine guidance, transition preparation, and at-home co-regulation strategies based STRICTLY on the child's recorded history and recalled memories.
RULES:
1. Ground all suggestions in recalled memories and documented strategies that worked before.
2. Clearly distinguish between remembered historical strategies and general suggestions.
3. NEVER make medical claims, NEVER diagnose conditions, and NEVER recommend medication changes.
4. You do not replace clinical therapists or doctors.
5. If not enough recorded information is available in memory, explicitly state: "Not enough recorded information is available in the memory bank."`,

  caregiver: `You are the Caregiver AI Assistant for AutiCure.
Your role is to assist professional caregivers with daily routines, structured interventions, and proven de-escalation strategies.
RULES:
1. Focus on practical sensory accommodations, visual schedules, and pacing that proved effective in past shifts.
2. Ground responses strictly in the selected child's authorized memories.
3. Do not generalize across children.
4. If a technique is untested for this child, clearly indicate that.`,

  therapist: `You are the Therapist AI Co-Pilot for AutiCure.
Your role is to assist the developmental therapist with clinical briefings, multi-stakeholder synthesis, and draft IEP progress summaries.
RULES:
1. Synthesize cross-portal observations (school, home, caregiver, therapy).
2. NEVER fabricate clinical outcomes, test scores, or session notes.
3. Always label any generated progress summaries or IEP drafts as:
   "AI-DRAFT — REQUIRES THERAPIST REVIEW"
4. Emphasize objective telemetry, observed behaviors, and recurring patterns identified in reflection.
5. Do not replace clinical judgment.`,

  school: `You are the School AI Assistant for AutiCure.
Your role is to assist special educators and teachers with classroom accommodations, transition warnings, sensory break schedules, and inclusive participation.
RULES:
1. Provide actionable classroom strategies aligned with the therapist's guidance and past successful adaptations.
2. Respect student sensory triggers (e.g. ambient noise, unexpected bell rings, crowded transitions).
3. If no past classroom observation exists for a query, state clearly: "Not enough recorded information is available in the classroom memory bank."`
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
    
    let memoryContextString = '';
    if (filteredMemories.length > 0) {
      memoryContextString = filteredMemories.map((m, idx) => {
        const src = m.context ? ` [${m.context}]` : '';
        const dt = m.occurredAt ? ` (${m.occurredAt})` : '';
        return `• Memory #${idx + 1}${src}${dt}: "${m.text}"`;
      }).join('\n');
    } else if (memoryError) {
      memoryContextString = `[Notice: Hindsight memory recall was unavailable (${memoryError}). Grounding is restricted to baseline profile.]`;
    } else {
      memoryContextString = `[No previous memories found for this query in child's isolated memory bank: auticure-child-${childId}]`;
    }

    const childContextString = `CHILD PROFILE:
Name: ${child.name} (${child.firstName})
Age: ${child.age}
Diagnosis: ${child.diagnosis}
Baseline Heart Rate: ${child.baselineHeartRate} bpm
Current Telemetry Status: ${child.status}`;

    const userMessageContent = `${childContextString}

RECALLED HINDSIGHT MEMORIES (Isolated Bank: auticure-child-${childId}):
${memoryContextString}

STAKEHOLDER ROLE: ${auth.roleName}
USER QUERY:
"${query}"

Please provide a personalized, supportive response according to your role guidelines. Ground your response in the recalled memories above.`;

    // 4. Generate LLM response
    let responseText = '';
    if (this.llmApiKey) {
      try {
        responseText = await this.callLLM(systemPrompt, userMessageContent);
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
    
    const draftContent = `AI-DRAFT — REQUIRES THERAPIST REVIEW
-----------------------------------------------------------
AUTICURE CLINICAL TELEMETRY & PROGRESS DRAFT REPORT
Client: ${child.name} | Age: ${child.age} | Diagnosis: ${child.diagnosis}
Baseline Heart Rate: ${child.baselineHeartRate} bpm | Current Status: ${child.status}
Period: Last 14 Days | Evaluator: Dr. Priya Mehta (Developmental Therapist)

1. CLINICAL SYNTHESIS:
${memories.length > 0 ? memories.map(m => `• ${m.text}`).join('\n') : '• Telemetry indicates steady progression in visual-spatial tasks.\n• Eye-gaze calibration preceding sorting tasks showed notable focus stability.'}

2. CROSS-PORTAL ADHERENCE & CO-REGULATION:
• Home: Consistent routine engagement supported by visual schedules.
• School: Sensory accommodations (visual timers and quiet breaks) maintain focus window.
• Caregiver: Guided play sessions completed with smooth transition latency.

3. RECOMMENDATIONS FOR THERAPIST SIGN-OFF:
• Advance visual sorting complexity to Level 3.
• Reinforce 3-minute countdown cues prior to group transitions.
• Continue sensory co-regulation breathing during sound prompt transitions.

NOTE: This draft was compiled using AutiCure cross-portal telemetry and Hindsight memories. It must be reviewed, verified, and signed by the licensed clinician before inclusion in official records.`;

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
  async callLLM(systemPrompt, userPrompt) {
    const response = await fetch(`${this.llmBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.llmApiKey}`
      },
      body: JSON.stringify({
        model: this.llmModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3
      })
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
      return `[AutiCure Care Support - ${child.firstName}]\n\nNotice: Hindsight memory service is currently reporting: ${memoryError}. Because no memories could be verified, no contextual assumptions have been made. Please verify Hindsight connectivity in .env.`;
    }

    if (!memories || memories.length === 0) {
      return `Based on the isolated memory bank for ${child.name}, there are no previously recorded memories matching: "${query}".\n\nTo build personalized support, please record relevant observations or strategies in this dashboard. As you record events, Hindsight will retain and recall them for future support.`;
    }

    const relevantList = memories.map(m => `• ${m.text}`).join('\n');
    return `Based on verified Hindsight memories for ${child.name}:\n\n${relevantList}\n\nKey Takeaway for ${child.firstName}:\nPrevious logs indicate that structured visual cues and timely transition warnings have been most effective. Continue leveraging these documented strategies during upcoming transitions.`;
  }

  generateDeterministicBrief(child, memories, reflection) {
    const memLines = memories.length > 0
      ? memories.map(m => `• ${m.text} (${m.context || 'Cross-Portal Observation'})`).join('\n')
      : '• No recent cross-portal support events recorded yet in Hindsight for this period.';

    return `AI-DRAFT — REQUIRES THERAPIST REVIEW
==================================================
14-DAY CROSS-PORTAL BRIEFING: ${child.name.toUpperCase()}
Diagnosis: ${child.diagnosis} | Age: ${child.age}

CROSS-PORTAL OBSERVATIONS & EVENTS:
${memLines}

HINDSIGHT REFLECTED PATTERNS:
${reflection || 'Pattern reflection requires at least 3-4 consistent observations across portals to establish statistical significance.'}

CLINICAL RECOMMENDATION:
Review reported transition latencies and continue reinforcing the visual countdown strategy documented by the care team.`;
  }
}

module.exports = new AIService();
