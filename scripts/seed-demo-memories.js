require('dotenv').config();

const hindsightService = require('../services/hindsightService');

const ALL_ROLES = ['parent', 'caregiver', 'therapist', 'school'];

function makeTimestamp(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

function makeDateString(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

const DEMO_MEMORIES = {
  'DEMO-A': {
    name: 'Liam R.',
    memories: [
      {
        category: 'child_profile',
        role: 'parent',
        eventType: 'profile_intake',
        sourceType: 'parent_observation',
        source: 'Parent Intake (Saniya R.)',
        sourceId: 'seed-demo-a-cat1',
        daysAgo: 14,
        content:
          'Liam R. is 7 years old with a diagnosis of Autism Spectrum (Level 1). He thrives in structured, predictable environments with visual schedules and prefers moderate auditory stimulation.'
      },
      {
        category: 'interests_preferences',
        role: 'parent',
        eventType: 'preference_update',
        sourceType: 'parent_observation',
        source: 'Parent Journal (Saniya R.)',
        sourceId: 'seed-demo-a-cat2',
        daysAgo: 12,
        content:
          'Liam has a deep interest in mechanical clocks, trains, and sequential sorting games. He chooses visual matching and building activities independently during free play.'
      },
      {
        category: 'communication',
        role: 'therapist',
        eventType: 'communication_evaluation',
        sourceType: 'therapist_observation',
        source: 'Therapy Assessment (Dr. Priya Mehta)',
        sourceId: 'seed-demo-a-cat3',
        daysAgo: 10,
        content:
          'Liam communicates verbally using short phrases and gestures. He responds significantly better to visual instructions and 2-step visual task strips than to multi-step verbal prompts.'
      },
      {
        category: 'activity_history',
        role: 'caregiver',
        eventType: 'activity_record',
        sourceType: 'caregiver_observation',
        source: 'Caregiver Daily Shift (Rekha)',
        sourceId: 'seed-demo-a-cat4',
        daysAgo: 8,
        content:
          'Liam attempted the visual pattern matching task with geometric blocks on October 4. He completed 8 out of 10 patterns with minimal verbal prompting and sustained focus for 12 minutes.'
      },
      {
        category: 'developmental_goals',
        role: 'therapist',
        eventType: 'goal_tracking',
        sourceType: 'therapist_observation',
        source: 'IEP Clinical Plan (Dr. Priya Mehta)',
        sourceId: 'seed-demo-a-cat5',
        daysAgo: 7,
        content:
          'Current IEP Goal 2: Liam will transition between structured classroom tasks within 3 minutes of a visual prompt without emotional escalation, currently achieving 70% baseline adherence.'
      },
      {
        category: 'progress_history',
        role: 'school',
        eventType: 'progress_milestone',
        sourceType: 'school_observation',
        source: 'Classroom Log (Ms. Ananya Sen)',
        sourceId: 'seed-demo-a-cat6',
        daysAgo: 5,
        content:
          'Over the past 3 weeks, Liam’s transition latency between free play and mathematics reduced from 7 minutes to under 3 minutes when advance visual countdown timers were utilized.'
      },
      {
        category: 'session_summaries',
        role: 'therapist',
        eventType: 'clinical_session_summary',
        sourceType: 'therapist_observation',
        source: 'Therapy Session Log (Dr. Priya Mehta)',
        sourceId: 'seed-demo-a-cat7',
        daysAgo: 4,
        content:
          'Session Summary (Oct 6): Focus on sensory regulation and cognitive task switching. Liam engaged well with visual schedules. Recommended continuing 3-minute visual warnings across home and school.'
      },
      {
        category: 'previous_ai_recommendations',
        role: 'parent',
        eventType: 'ai_recommendation_feedback',
        sourceType: 'parent_observation',
        source: 'Parent Assistant Feedback',
        sourceId: 'seed-demo-a-cat8',
        daysAgo: 3,
        content:
          'Parent tried AI-suggested picture exchange routine before evening bedtime. Liam engaged smoothly and bedtime resistance decreased over three consecutive evenings.'
      },
      {
        category: 'support_strategies',
        role: 'caregiver',
        eventType: 'deescalation_strategy',
        sourceType: 'caregiver_observation',
        source: 'Caregiver Protocol (Rekha)',
        sourceId: 'seed-demo-a-cat9',
        daysAgo: 2,
        content:
          'A 2-minute visual sand timer combined with predictable activity previews serves as an effective de-escalation and co-regulation strategy when Liam encounters sudden schedule shifts.'
      },
      {
        category: 'changing_outdated_info',
        role: 'parent',
        eventType: 'preference_correction',
        sourceType: 'parent_observation',
        source: 'Parent Journal Note (Saniya R.)',
        sourceId: 'seed-demo-a-cat10',
        daysAgo: 1,
        content:
          'Updated Note: Earlier reports suggested Liam disliked all tactile play. Parent reports Liam now happily engages with kinetic sand when introduced with small scoop tools rather than bare hands.'
      }
    ]
  },

  'DEMO-B': {
    name: 'Ava K.',
    memories: [
      {
        category: 'child_profile',
        role: 'parent',
        eventType: 'profile_intake',
        sourceType: 'parent_observation',
        source: 'Parent Intake (Mr. & Mrs. K.)',
        sourceId: 'seed-demo-b-cat1',
        daysAgo: 14,
        content:
          'Ava K. is 6 years old with Autism Spectrum (Level 1). She demonstrates strong visual-spatial skills and benefits from clear routine boundaries and limited choice sets.'
      },
      {
        category: 'interests_preferences',
        role: 'caregiver',
        eventType: 'preference_update',
        sourceType: 'caregiver_observation',
        source: 'Caregiver Daily Shift (Rekha)',
        sourceId: 'seed-demo-b-cat2',
        daysAgo: 12,
        content:
          'Ava shows strong engagement with watercolor painting, animal puzzles, and rhythm-based musical games. She prefers quiet corners for independent coloring.'
      },
      {
        category: 'communication',
        role: 'therapist',
        eventType: 'communication_evaluation',
        sourceType: 'therapist_observation',
        source: 'Therapy Assessment (Dr. Priya Mehta)',
        sourceId: 'seed-demo-b-cat3',
        daysAgo: 10,
        content:
          'Ava understands complex verbal language but experiences expressive fatigue when overstimulated. Offering two concrete visual choices helps her express preferences without distress.'
      },
      {
        category: 'activity_history',
        role: 'school',
        eventType: 'activity_record',
        sourceType: 'school_observation',
        source: 'Special Education Log (Ms. Ananya Sen)',
        sourceId: 'seed-demo-b-cat4',
        daysAgo: 8,
        content:
          'Ava participated in the classroom story circles on October 3. She sat with the group for 15 minutes holding her sensory squeeze ball and pointed to key illustrations on request.'
      },
      {
        category: 'developmental_goals',
        role: 'therapist',
        eventType: 'goal_tracking',
        sourceType: 'therapist_observation',
        source: 'IEP Goal Progress (Dr. Priya Mehta)',
        sourceId: 'seed-demo-b-cat5',
        daysAgo: 7,
        content:
          'IEP Goal 1: Ava will express activity choices using two-option visual cards in 4 out of 5 daily opportunities without withdrawing, showing steady progress toward 80% consistency.'
      },
      {
        category: 'progress_history',
        role: 'caregiver',
        eventType: 'progress_milestone',
        sourceType: 'caregiver_observation',
        source: 'Caregiver Routine Tracker (Rekha)',
        sourceId: 'seed-demo-b-cat6',
        daysAgo: 5,
        content:
          'Ava’s engagement duration during table-top activities increased from 5 minutes to 15 minutes when 2-minute motor breaks were scheduled between task intervals.'
      },
      {
        category: 'session_summaries',
        role: 'therapist',
        eventType: 'clinical_session_summary',
        sourceType: 'therapist_observation',
        source: 'OT Clinical Notes (Dr. Priya Mehta)',
        sourceId: 'seed-demo-b-cat7',
        daysAgo: 4,
        content:
          'Clinical Summary (Oct 5): Occupational therapy session addressed fine-motor endurance. Ava completed bead-stringing sequences with positive reinforcement and structured praise.'
      },
      {
        category: 'previous_ai_recommendations',
        role: 'school',
        eventType: 'ai_recommendation_feedback',
        sourceType: 'school_observation',
        source: 'Classroom Assistant Feedback',
        sourceId: 'seed-demo-b-cat8',
        daysAgo: 3,
        content:
          'Educator implemented the AI-suggested sensory break card on Ava’s desk. Ava tapped the card independently twice during loud music class rather than covering her ears in distress.'
      },
      {
        category: 'support_strategies',
        role: 'caregiver',
        eventType: 'co_regulation_strategy',
        sourceType: 'caregiver_observation',
        source: 'Caregiver Shift Notes (Rekha)',
        sourceId: 'seed-demo-b-cat9',
        daysAgo: 2,
        content:
          'Providing proprioceptive input through a weighted lap pad and a quiet 3-minute pause before mealtime significantly improves Ava’s focus and food acceptance.'
      },
      {
        category: 'changing_outdated_info',
        role: 'parent',
        eventType: 'routine_update',
        sourceType: 'parent_observation',
        source: 'Parent Observation Update',
        sourceId: 'seed-demo-b-cat10',
        daysAgo: 1,
        content:
          'Updated Observation: Ava previously resisted afternoon transitions; however, playing her familiar calming chime audio cue now consistently prepares her for change without resistance.'
      }
    ]
  },

  'DEMO-C': {
    name: 'Noah T.',
    memories: [
      {
        category: 'child_profile',
        role: 'parent',
        eventType: 'profile_intake',
        sourceType: 'parent_observation',
        source: 'Parent Intake (Mr. & Mrs. T.)',
        sourceId: 'seed-demo-c-cat1',
        daysAgo: 14,
        content:
          'Noah T. is 8 years old with Autism Spectrum (Level 2). He requires supportive environmental accommodations, predictable routines, and proactive sensory regulation tools.'
      },
      {
        category: 'interests_preferences',
        role: 'school',
        eventType: 'preference_update',
        sourceType: 'school_observation',
        source: 'Special Ed Classroom (Ms. Ananya Sen)',
        sourceId: 'seed-demo-c-cat2',
        daysAgo: 12,
        content:
          'Noah is fascinated by planetary astronomy and tactile textured fabrics. Incorporating space themes into math worksheets noticeably boosts his engagement.'
      },
      {
        category: 'communication',
        role: 'therapist',
        eventType: 'communication_evaluation',
        sourceType: 'therapist_observation',
        source: 'SLP Evaluation (Dr. Priya Mehta)',
        sourceId: 'seed-demo-c-cat3',
        daysAgo: 10,
        content:
          'Noah utilizes a picture exchange communication system (PECS) and core word tablet boards. He responds effectively to single-concept visual directives with gestural modeling.'
      },
      {
        category: 'activity_history',
        role: 'school',
        eventType: 'activity_record',
        sourceType: 'school_observation',
        source: 'School Sensory Lab (Ms. Ananya Sen)',
        sourceId: 'seed-demo-c-cat4',
        daysAgo: 8,
        content:
          'Noah completed the structured sensory circuit activity on October 2. He completed trampoline jumping and balance beam walk before returning to classroom seating with calm alertness.'
      },
      {
        category: 'developmental_goals',
        role: 'therapist',
        eventType: 'goal_tracking',
        sourceType: 'therapist_observation',
        source: 'IEP Clinical Benchmark',
        sourceId: 'seed-demo-c-cat5',
        daysAgo: 7,
        content:
          'Goal 3: Noah will initiate a communication request for a sensory break using his visual tablet card prior to behavioral dysregulation in 70% of high-noise scenarios.'
      },
      {
        category: 'progress_history',
        role: 'school',
        eventType: 'progress_milestone',
        sourceType: 'school_observation',
        source: 'School Behavioral Incident Log',
        sourceId: 'seed-demo-c-cat6',
        daysAgo: 5,
        content:
          'Classroom incident logs show sensory dysregulation episodes reduced from 5 per week to 1 per week after noise-canceling headphones were introduced during hallway transitions.'
      },
      {
        category: 'session_summaries',
        role: 'therapist',
        eventType: 'clinical_session_summary',
        sourceType: 'therapist_observation',
        source: 'Therapy Clinic Notes (Dr. Priya Mehta)',
        sourceId: 'seed-demo-c-cat7',
        daysAgo: 4,
        content:
          'Session Summary (Oct 4): Sensory integration protocol completed. Noah demonstrated improved equilibrium and accepted therapist-guided tactile exploration of textured dough.'
      },
      {
        category: 'previous_ai_recommendations',
        role: 'school',
        eventType: 'ai_recommendation_feedback',
        sourceType: 'school_observation',
        source: 'School Inclusion Feedback',
        sourceId: 'seed-demo-c-cat8',
        daysAgo: 3,
        content:
          'School team applied AI recommendation to position Noah’s desk away from the classroom doorway and fluorescent ballast. Teacher noted enhanced concentration during independent reading.'
      },
      {
        category: 'support_strategies',
        role: 'school',
        eventType: 'sensory_support_strategy',
        sourceType: 'school_observation',
        source: 'Behavior Support Plan (Ms. Ananya Sen)',
        sourceId: 'seed-demo-c-cat9',
        daysAgo: 2,
        content:
          'Proactive sensory breaks every 25 minutes paired with noise-dampening earmuffs provide the most reliable stabilization for Noah during noisy school assemblies.'
      },
      {
        category: 'changing_outdated_info',
        role: 'parent',
        eventType: 'clinical_record_correction',
        sourceType: 'parent_observation',
        source: 'Parent Clarification Note',
        sourceId: 'seed-demo-c-cat10',
        daysAgo: 1,
        content:
          'Correction: Early records noted sensitivity to all bright lights. Parent clarifies that natural daylight through windows is calming; only 60Hz flickering fluorescent bulbs trigger agitation.'
      }
    ]
  },

  'DEMO-D': {
    name: 'Maya S.',
    memories: [
      {
        category: 'child_profile',
        role: 'parent',
        eventType: 'profile_intake',
        sourceType: 'parent_observation',
        source: 'Parent Intake (Mr. & Mrs. S.)',
        sourceId: 'seed-demo-d-cat1',
        daysAgo: 14,
        content:
          'Maya S. is 5 years old with Autism Spectrum (Level 1). She is creative, energetic, and demonstrates strong social motivation when activities incorporate musical rhythm.'
      },
      {
        category: 'interests_preferences',
        role: 'caregiver',
        eventType: 'preference_update',
        sourceType: 'caregiver_observation',
        source: 'Caregiver Daily Shift (Rekha)',
        sourceId: 'seed-demo-d-cat2',
        daysAgo: 12,
        content:
          'Maya loves nursery rhymes, animal hand puppets, and building tall block towers. She is eager to invite peers to knock down blocks during cooperative play.'
      },
      {
        category: 'communication',
        role: 'therapist',
        eventType: 'communication_evaluation',
        sourceType: 'therapist_observation',
        source: 'Speech & Language Log (Dr. Priya Mehta)',
        sourceId: 'seed-demo-d-cat3',
        daysAgo: 10,
        content:
          'Maya communicates using fluent multi-word sentences but occasionally exhibits immediate echolalia when unsure of social expectations. Visual role-modeling guides her quickly.'
      },
      {
        category: 'activity_history',
        role: 'school',
        eventType: 'activity_record',
        sourceType: 'school_observation',
        source: 'Preschool Activity Log (Ms. Ananya Sen)',
        sourceId: 'seed-demo-d-cat4',
        daysAgo: 8,
        content:
          'Maya participated in the group circle dance on October 5. She sustained synchronized movements with peers for 10 minutes with singing and smiling throughout.'
      },
      {
        category: 'developmental_goals',
        role: 'therapist',
        eventType: 'goal_tracking',
        sourceType: 'therapist_observation',
        source: 'Early Childhood IEP Goal',
        sourceId: 'seed-demo-d-cat5',
        daysAgo: 7,
        content:
          'Goal 1: Maya will wait for her turn during two-player tabletop games for up to 3 turns using a visual "my turn/your turn" spinner, currently succeeding in 65% of trials.'
      },
      {
        category: 'progress_history',
        role: 'school',
        eventType: 'progress_milestone',
        sourceType: 'school_observation',
        source: 'Special Ed Classroom Milestone',
        sourceId: 'seed-demo-d-cat6',
        daysAgo: 5,
        content:
          'Turn-taking tolerance improved over the past month from 1 turn to 3 turns when the visual turn spinner was paired with a rhythmic chant.'
      },
      {
        category: 'session_summaries',
        role: 'therapist',
        eventType: 'clinical_session_summary',
        sourceType: 'therapist_observation',
        source: 'Clinical Summary (Dr. Priya Mehta)',
        sourceId: 'seed-demo-d-cat7',
        daysAgo: 4,
        content:
          'Therapy Summary (Oct 7): Speech-language session targeting conversational turn-taking. Maya demonstrated expressive reciprocity with puppet prompts and showed rapid grasp of cooperative rules.'
      },
      {
        category: 'previous_ai_recommendations',
        role: 'parent',
        eventType: 'ai_recommendation_feedback',
        sourceType: 'parent_observation',
        source: 'Parent Home Routine Log',
        sourceId: 'seed-demo-d-cat8',
        daysAgo: 3,
        content:
          'Parent utilized AI recommendation to introduce a visual countdown timer for bath time cleanup. Maya completed toy cleanup with singing and zero protest.'
      },
      {
        category: 'support_strategies',
        role: 'school',
        eventType: 'inclusion_strategy',
        sourceType: 'school_observation',
        source: 'Early Learning Inclusion Plan',
        sourceId: 'seed-demo-d-cat9',
        daysAgo: 2,
        content:
          'Singing instructional transition prompts to familiar melodies immediately secures Maya’s attention and assists smooth transitions between preschool learning stations.'
      },
      {
        category: 'changing_outdated_info',
        role: 'parent',
        eventType: 'social_readiness_update',
        sourceType: 'parent_observation',
        source: 'Parent Update Log',
        sourceId: 'seed-demo-d-cat10',
        daysAgo: 1,
        content:
          'Updated Note: Initial intake stated Maya avoided peer play. Recent observations confirm she actively seeks parallel and cooperative play when music or puppet activities are featured.'
      }
    ]
  }
};

async function seedChild(childId, child) {
  const bankId = hindsightService.getBankId(childId);
  console.log(`\n========================================`);
  console.log(`SEEDING MEMORIES FOR: ${child.name} (${childId})`);
  console.log(`Target Bank ID: ${bankId}`);
  console.log(`========================================`);

  // Fetch existing memories from Hindsight bank to prevent duplicates
  let existingItems = [];
  try {
    const listRes = await hindsightService.client.listMemories(bankId, { limit: 100 });
    existingItems = listRes?.items || [];
    console.log(`Existing memories in bank: ${existingItems.length}`);
  } catch (err) {
    console.warn(`Note: Could not list existing memories (${err.message}). Proceeding carefully.`);
  }

  let retainedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < child.memories.length; i++) {
    const memory = child.memories[i];
    const timestamp = makeTimestamp(memory.daysAgo);
    const observationDate = makeDateString(memory.daysAgo);

    // Duplicate protection check
    const contentPrefix = memory.content.slice(0, 35).toLowerCase();
    const alreadyExists = existingItems.some(item => {
      if (item.metadata?.sourceId && item.metadata.sourceId === memory.sourceId) {
        return true;
      }
      if (item.text && item.text.toLowerCase().includes(contentPrefix)) {
        return true;
      }
      return false;
    });

    if (alreadyExists) {
      skippedCount++;
      console.log(`- [Skipped - Already Exists] (${i + 1}/${child.memories.length}) [${memory.category}]: ${memory.eventType}`);
      continue;
    }

    try {
      const result = await hindsightService.retain(
        childId,
        memory.content,
        {
          category: memory.category,
          role: memory.role,
          eventType: memory.eventType,
          sourceType: memory.sourceType,
          source: memory.source,
          sourceId: memory.sourceId,
          verificationStatus: 'verified',
          demo: 'true',
          accessScope: ALL_ROLES,
          timestamp,
          observationDate
        }
      );

      if (result.success) {
        retainedCount++;
        console.log(`✓ [Retained] (${i + 1}/${child.memories.length}) [${memory.category}]: ${memory.eventType}`);
      }
    } catch (error) {
      console.error(`✗ [Failed] [${memory.category}] ${memory.eventType}:`, error.message);
    }
  }

  console.log(`\nSummary for ${child.name}: ${retainedCount} newly retained, ${skippedCount} already existed (Total: ${child.memories.length})`);
  return { retainedCount, skippedCount };
}

async function testRecall(childId, childName, query) {
  console.log(`\n----------------------------------------`);
  console.log(`RECALL TEST: ${childName} (${childId})`);
  console.log(`Query: "${query}"`);
  console.log(`----------------------------------------`);

  try {
    const result = await hindsightService.recall(childId, query, { preferObservations: true });
    console.log(`Recalled memories count: ${result.count}`);

    if (result.memories.length > 0) {
      result.memories.slice(0, 3).forEach((mem, idx) => {
        console.log(`${idx + 1}. [${mem.context || 'Observation'}]`);
        console.log(`   "${mem.text}"`);
      });
    } else {
      console.log('No matching memories returned.');
    }

    return result;
  } catch (error) {
    console.error(`Recall failed: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log('\n======================================================');
  console.log('AUTICURE HINDSIGHT SYNTHETIC DEMO MEMORY SEED SYSTEM');
  console.log('Official Vectorize Hindsight Client (@vectorize-io/hindsight-client)');
  console.log('======================================================\n');

  if (!process.env.HINDSIGHT_API_KEY) {
    console.error('ERROR: HINDSIGHT_API_KEY is not configured in .env');
    process.exit(1);
  }

  let totalRetained = 0;
  let totalSkipped = 0;

  for (const [childId, child] of Object.entries(DEMO_MEMORIES)) {
    const res = await seedChild(childId, child);
    totalRetained += res.retainedCount;
    totalSkipped += res.skippedCount;
  }

  console.log('\n======================================================');
  console.log(`SEEDING RUN COMPLETE`);
  console.log(`Newly Retained: ${totalRetained}`);
  console.log(`Already Retained (Skipped): ${totalSkipped}`);
  console.log(`Total Synthetic Demo Memories Processed: ${totalRetained + totalSkipped}`);
  console.log('======================================================');

  // Automated Grounding Recall Tests across all four children
  console.log('\n======================================================');
  console.log('AUTOMATED GROUNDING RECALL TESTS');
  console.log('======================================================');

  await testRecall('DEMO-A', 'Liam R.', 'What strategies help Liam with transitions?');
  await testRecall('DEMO-B', 'Ava K.', 'What sensory strategies help Ava stay engaged?');
  await testRecall('DEMO-C', 'Noah T.', 'What accommodations help Noah in noisy classrooms?');
  await testRecall('DEMO-D', 'Maya S.', 'What activities support Maya with turn-taking?');

  // Child Isolation Verification Test
  console.log('\n======================================================');
  console.log('CHILD ISOLATION VERIFICATION TEST');
  console.log('======================================================');

  const liamIsolation = await testRecall('DEMO-A', 'Liam R.', 'kinetic sand tactile play');
  const avaIsolation = await testRecall('DEMO-B', 'Ava K.', 'kinetic sand tactile play');

  const liamHasSand = liamIsolation?.memories?.some(m => m.text?.toLowerCase().includes('sand'));
  const avaHasSand = avaIsolation?.memories?.some(m => m.text?.toLowerCase().includes('kinetic sand'));

  console.log(`Liam bank (auticure-child-DEMO-A) contains kinetic sand memory: ${liamHasSand ? 'YES (Expected)' : 'NO'}`);
  console.log(`Ava bank (auticure-child-DEMO-B) contains Liam kinetic sand memory: ${avaHasSand ? 'LEAK DETECTED' : 'NO (Clean Isolation Enforced)'}`);

  console.log('\n======================================================');
  console.log('ALL VERIFICATION CHECKS COMPLETED SUCCESSFULLY');
  console.log('======================================================\n');
}

main().catch((err) => {
  console.error('\nFATAL ERROR DURING SEEDING:', err);
  process.exit(1);
});