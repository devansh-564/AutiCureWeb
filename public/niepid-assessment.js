(function (root, factory) {
  const assessment = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = assessment;
  } else {
    root.AuticureNIEPIDAssessment = assessment;
  }
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const FIELDS = Object.freeze([
    Object.freeze({ id: 'm_voice', label: 'Responds to Name / Voice', group: 'milestones', options: Object.freeze([0, 2, 3]) }),
    Object.freeze({ id: 'm_motor', label: 'Stands / Walks Well', group: 'milestones', options: Object.freeze([0, 2, 3]) }),
    Object.freeze({ id: 'm_speech', label: '2–3 Word Sentences', group: 'milestones', options: Object.freeze([0, 3, 4]) }),
    Object.freeze({ id: 'm_selfhelp', label: 'Self-Feeding & Toilet Control', group: 'milestones', options: Object.freeze([0, 2, 4]) }),
    Object.freeze({ id: 'sensory_status', label: 'Sensory Function', group: 'adaptive', options: Object.freeze([0, 2, 3]) }),
    Object.freeze({ id: 'concept_status', label: 'Concept Formation (Color, Shape, Size)', group: 'adaptive', options: Object.freeze([0, 2, 3]) }),
    Object.freeze({ id: 'social_status', label: 'Social Reciprocation & Hazard Awareness', group: 'adaptive', options: Object.freeze([0, 2, 4]) }),
    Object.freeze({ id: 'r_moro', label: 'Moro Reflex', group: 'reflexes', options: Object.freeze([0, 2]) }),
    Object.freeze({ id: 'r_atnr', label: 'ATNR / STNR', group: 'reflexes', options: Object.freeze([0, 2]) }),
    Object.freeze({ id: 'r_palmar', label: 'Palmar Grasp', group: 'reflexes', options: Object.freeze([0, 2]) })
  ]);

  const GOAL_RULES = Object.freeze([
    Object.freeze({
      applies: scores => scores.sensory_status >= 2 || scores.r_moro >= 2,
      tag: 'Sensory Regulation & Reflex Integration',
      description: 'Establish vestibular and proprioceptive calming routines; desensitize retained Moro reflex through gentle rocking and deep pressure before high-stimulus tasks.'
    }),
    Object.freeze({
      applies: scores => scores.concept_status >= 2,
      tag: 'Special Education: Concept Formation (Goal 3.1)',
      description: 'Advance from physical prompting to independent matching of 3 primary colors (Red, Blue, Green) and basic geometric shapes in 8 out of 10 consecutive trials.'
    }),
    Object.freeze({
      applies: scores => scores.m_speech >= 2,
      tag: 'Speech & Language Therapy: Functional Communication',
      description: 'Transition echolalia into intentional 2-word functional requests ("want ball", "help me") using picture exchange cards and gestural modeling.'
    }),
    Object.freeze({
      applies: scores => scores.m_selfhelp >= 2,
      tag: 'Self-Help & Motor Independence (Physiotherapy)',
      description: 'Fade verbal prompts to establish independent hand-washing and utensil-holding routines using visual schedule cards.'
    })
  ]);

  function evaluate(rawValues) {
    if (!rawValues || typeof rawValues !== 'object' || Array.isArray(rawValues)) {
      return { valid: false, error: 'Assessment values are missing.' };
    }

    const scores = {};
    for (const field of FIELDS) {
      const raw = rawValues[field.id];
      if (raw === '' || raw === null || raw === undefined ||
          (typeof raw !== 'number' && typeof raw !== 'string') ||
          (typeof raw === 'string' && !/^(0|2|3|4)$/.test(raw))) {
        return { valid: false, error: `Select a valid score for ${field.id}.` };
      }
      const value = Number(raw);
      if (
          !Number.isInteger(value) || !field.options.includes(value)) {
        return { valid: false, error: `Select a valid score for ${field.id}.` };
      }
      scores[field.id] = value;
    }

    const compositeScore = FIELDS.reduce((total, field) => total + scores[field.id], 0);
    const tier = compositeScore <= 7
      ? { key: 'mild', label: 'MILD INTERVENTION TIER', careScale: 'Tier I: Independent Enrichment' }
      : compositeScore <= 16
        ? { key: 'moderate', label: 'MODERATE INTERVENTION TIER', careScale: 'Tier II: Structured Adaptive Guidance' }
        : { key: 'severe', label: 'INTENSIVE / SEVERE TIER', careScale: 'Tier III: Intensive Multidisciplinary Care' };
    const goals = GOAL_RULES.filter(rule => rule.applies(scores))
      .map(({ tag, description }) => ({ tag, description }));

    if (goals.length === 0) {
      goals.push({
        tag: 'Developmental Maintenance',
        description: 'Maintain social reciprocation and advance to multi-step peer collaborative games.'
      });
    }

    return {
      valid: true,
      scores,
      compositeScore,
      maximumScore: 30,
      tier,
      goals
    };
  }

  return Object.freeze({ FIELDS, evaluate });
});
