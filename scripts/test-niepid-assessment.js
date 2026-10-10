const assert = require('node:assert/strict');
const { FIELDS, evaluate } = require('../public/niepid-assessment');

function values(overrides = {}) {
  return Object.fromEntries(FIELDS.map(({ id }) => [id, overrides[id] ?? 0]));
}

function assertTier(scoreValues, score, key, scale) {
  const result = evaluate(scoreValues);
  assert.equal(result.valid, true);
  assert.equal(result.compositeScore, score);
  assert.equal(result.maximumScore, 30);
  assert.equal(result.tier.key, key);
  assert.equal(result.tier.careScale, scale);
  return result;
}

const mild = assertTier(values(), 0, 'mild', 'Tier I: Independent Enrichment');
assert.deepEqual(mild.goals.map(goal => goal.tag), ['Developmental Maintenance']);

assertTier(values({ m_voice: 2, m_motor: 2, sensory_status: 2, r_moro: 2 }), 8, 'moderate', 'Tier II: Structured Adaptive Guidance');
assertTier(values({ m_voice: 3, m_motor: 3, m_speech: 4, m_selfhelp: 4, sensory_status: 2 }), 16, 'moderate', 'Tier II: Structured Adaptive Guidance');
assertTier(values({ m_voice: 3, m_motor: 3, m_speech: 4, m_selfhelp: 4, sensory_status: 3 }), 17, 'severe', 'Tier III: Intensive Multidisciplinary Care');
assertTier(values({ m_voice: 3, m_motor: 3, m_speech: 4, m_selfhelp: 4, sensory_status: 3, concept_status: 3, social_status: 4, r_moro: 2, r_atnr: 2 }), 28, 'severe', 'Tier III: Intensive Multidisciplinary Care');
assertTier(values({ m_voice: 3, m_motor: 3, m_speech: 4, m_selfhelp: 4, sensory_status: 3, concept_status: 3, social_status: 4, r_moro: 2, r_atnr: 2, r_palmar: 2 }), 30, 'severe', 'Tier III: Intensive Multidisciplinary Care');

const sensoryGoal = evaluate(values({ sensory_status: 2 }));
assert.equal(sensoryGoal.goals[0].tag, 'Sensory Regulation & Reflex Integration');
assert.equal(evaluate(values({ r_moro: 2 })).goals[0].tag, 'Sensory Regulation & Reflex Integration');
assert.equal(evaluate(values({ concept_status: 2 })).goals[0].tag, 'Special Education: Concept Formation (Goal 3.1)');
assert.equal(evaluate(values({ m_speech: 3 })).goals[0].tag, 'Speech & Language Therapy: Functional Communication');
assert.equal(evaluate(values({ m_selfhelp: 2 })).goals[0].tag, 'Self-Help & Motor Independence (Physiotherapy)');

const multipleGoals = evaluate(values({ sensory_status: 2, concept_status: 2, m_speech: 3, m_selfhelp: 2 }));
assert.equal(multipleGoals.goals.length, 4);
assert.equal(evaluate(values({ m_voice: 1 })).valid, false);
assert.equal(evaluate(values({ m_voice: ' 0' })).valid, false);
assert.equal(evaluate({}).valid, false);

console.log('PASS: 0, 8, 16, 17, 28, 30; mild/moderate/severe tiers; care scales; fallback and conditional goals; invalid and missing inputs.');
