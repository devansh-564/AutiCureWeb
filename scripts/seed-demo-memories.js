require('dotenv').config();

const hindsightService = require('../services/hindsightService');

const ALL_ROLES = ['parent', 'caregiver', 'therapist', 'school'];

const DEMO_MEMORIES = {
  'DEMO-A': {
    name: 'Liam R.',
    memories: [
      {
        role: 'parent',
        eventType: 'home_routine',
        content:
          'DEMO MEMORY: Liam finds sudden changes to his home routine difficult. Giving him advance notice and predictable steps has helped him prepare for changes.'
      },
      {
        role: 'parent',
        eventType: 'routine_preference',
        content:
          'DEMO MEMORY: Liam generally responds better when his evening routine is presented visually rather than explained only verbally.'
      },
      {
        role: 'caregiver',
        eventType: 'strategy_outcome',
        content:
          'DEMO MEMORY: A visual schedule helped Liam transition from play time to homework with less resistance.'
      },
      {
        role: 'caregiver',
        eventType: 'transition_strategy',
        content:
          'DEMO MEMORY: A two-minute countdown before changing activities helped Liam prepare for the transition.'
      },
      {
        role: 'school',
        eventType: 'classroom_observation',
        content:
          'DEMO MEMORY: Liam had difficulty transitioning from free play to mathematics when the transition was announced without warning.'
      },
      {
        role: 'school',
        eventType: 'classroom_strategy',
        content:
          'DEMO MEMORY: A visual transition cue and a short advance warning helped Liam move into the next classroom activity.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_observation',
        content:
          'DEMO MEMORY: Liam has responded positively to predictable transition cues and visual schedules during structured activities.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_guidance',
        content:
          'DEMO MEMORY: Continue observing whether advance warnings and visual schedules remain useful across different environments.'
      },
      {
        role: 'school',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Recent observations from home, caregiving, and school indicate that predictable transitions and visual cues have been useful strategies for Liam.'
      },
      {
        role: 'therapist',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Liam’s caregivers and school staff have both observed better transitions when expectations are introduced before the activity changes.'
      }
    ]
  },

  'DEMO-B': {
    name: 'Ava K.',
    memories: [
      {
        role: 'parent',
        eventType: 'routine',
        content:
          'DEMO MEMORY: Ava enjoys structured activities with a clear beginning and end.'
      },
      {
        role: 'parent',
        eventType: 'support_strategy',
        content:
          'DEMO MEMORY: Offering Ava two simple choices often helps her participate willingly.'
      },
      {
        role: 'caregiver',
        eventType: 'strategy_outcome',
        content:
          'DEMO MEMORY: A short movement break helped Ava return to a table activity with good engagement.'
      },
      {
        role: 'caregiver',
        eventType: 'task_support',
        content:
          'DEMO MEMORY: Ava completed a multi-step activity more comfortably when the steps were presented one at a time.'
      },
      {
        role: 'school',
        eventType: 'classroom_observation',
        content:
          'DEMO MEMORY: Ava participated well during structured classroom activities with clear task sequences.'
      },
      {
        role: 'school',
        eventType: 'classroom_strategy',
        content:
          'DEMO MEMORY: Hands-on activities helped Ava maintain engagement during classroom learning.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_observation',
        content:
          'DEMO MEMORY: Ava showed strong engagement during fine-motor and interactive activities.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_strategy',
        content:
          'DEMO MEMORY: A predictable task sequence supported Ava’s completion of a multi-step activity.'
      },
      {
        role: 'school',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Ava has shown positive engagement when activities have clear structure and predictable steps.'
      },
      {
        role: 'therapist',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Short movement breaks and simple choices have been useful participation supports for Ava.'
      }
    ]
  },

  'DEMO-C': {
    name: 'Noah T.',
    memories: [
      {
        role: 'parent',
        eventType: 'activity_support',
        content:
          'DEMO MEMORY: Noah participates more comfortably when activities are divided into shorter sections.'
      },
      {
        role: 'parent',
        eventType: 'transition_support',
        content:
          'DEMO MEMORY: Noah benefits when changes in routine are announced before the activity begins.'
      },
      {
        role: 'caregiver',
        eventType: 'environment',
        content:
          'DEMO MEMORY: Reducing background noise helped Noah remain engaged during a home activity.'
      },
      {
        role: 'caregiver',
        eventType: 'transition_strategy',
        content:
          'DEMO MEMORY: A first-then structure helped Noah complete a transition between activities.'
      },
      {
        role: 'school',
        eventType: 'classroom_observation',
        content:
          'DEMO MEMORY: A quieter workspace helped Noah complete classroom tasks with fewer distractions.'
      },
      {
        role: 'school',
        eventType: 'classroom_strategy',
        content:
          'DEMO MEMORY: Noah participated better when longer classroom activities were divided into smaller steps.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_observation',
        content:
          'DEMO MEMORY: Noah showed improved participation when structured activities were presented in shorter segments.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_strategy',
        content:
          'DEMO MEMORY: A predictable first-then structure supported Noah during transitions.'
      },
      {
        role: 'school',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Across home and school observations, reduced environmental distractions have supported Noah’s engagement.'
      },
      {
        role: 'therapist',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Shorter activity blocks and predictable transition cues have been useful supports for Noah.'
      }
    ]
  },

  'DEMO-D': {
    name: 'Maya S.',
    memories: [
      {
        role: 'parent',
        eventType: 'activity_preference',
        content:
          'DEMO MEMORY: Maya enjoys interactive learning activities and responds positively to encouraging feedback.'
      },
      {
        role: 'parent',
        eventType: 'visual_support',
        content:
          'DEMO MEMORY: Clear visual instructions help Maya complete activities more independently.'
      },
      {
        role: 'caregiver',
        eventType: 'choice_support',
        content:
          'DEMO MEMORY: Offering Maya a simple choice between two activities supports cooperation.'
      },
      {
        role: 'caregiver',
        eventType: 'positive_reinforcement',
        content:
          'DEMO MEMORY: Positive feedback after completing a task encouraged Maya to continue participating.'
      },
      {
        role: 'school',
        eventType: 'classroom_observation',
        content:
          'DEMO MEMORY: Maya participated strongly during structured group activities.'
      },
      {
        role: 'school',
        eventType: 'classroom_strategy',
        content:
          'DEMO MEMORY: Visual instructions helped Maya follow a multi-step classroom activity.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_observation',
        content:
          'DEMO MEMORY: Maya showed good engagement during interactive learning tasks.'
      },
      {
        role: 'therapist',
        eventType: 'therapy_strategy',
        content:
          'DEMO MEMORY: A visual sequence supported Maya during a multi-step activity.'
      },
      {
        role: 'school',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Maya has shown positive participation when activities are interactive and clearly structured.'
      },
      {
        role: 'therapist',
        eventType: 'cross_portal_pattern',
        content:
          'DEMO MEMORY: Visual instructions and positive reinforcement have supported Maya’s continued participation.'
      }
    ]
  }
};

function makeTimestamp(daysAgo, hoursAgo = 0) {
  const date = new Date();

  date.setDate(date.getDate() - daysAgo);
  date.setHours(date.getHours() - hoursAgo);

  return date.toISOString();
}

async function seedChild(childId, child) {
  console.log(`\n========================================`);
  console.log(`Seeding ${child.name}`);
  console.log(`Child ID: ${childId}`);
  console.log(`Bank: auticure-child-${childId}`);
  console.log(`========================================`);

  let success = 0;

  for (let i = 0; i < child.memories.length; i++) {
    const memory = child.memories[i];

    // Spread demo memories across the previous 2 weeks.
    const daysAgo = Math.min(13, 1 + Math.floor(i * 1.3));

    try {
      const result = await hindsightService.retain(
        childId,
        memory.content,
        {
          role: memory.role,
          eventType: memory.eventType,
          source: `AutiCure Synthetic Demo - ${memory.role}`,
          accessScope: ALL_ROLES,
          timestamp: makeTimestamp(daysAgo),
        }
      );

      if (result.success) {
        success++;
        console.log(
          `✓ ${i + 1}/${child.memories.length} retained: ${memory.eventType}`
        );
      }
    } catch (error) {
      console.error(
        `✗ Failed: ${memory.eventType}`,
        error.message
      );
    }
  }

  console.log(
    `\n${child.name}: ${success}/${child.memories.length} memories retained`
  );

  return success;
}

async function testRecall(childId, childName, query) {
  console.log(`\n----------------------------------------`);
  console.log(`RECALL TEST: ${childName}`);
  console.log(`Query: ${query}`);
  console.log(`----------------------------------------`);

  try {
    const result = await hindsightService.recall(
      childId,
      query,
      {
        preferObservations: true
      }
    );

    console.log(`Recalled memories: ${result.count}`);

    if (result.memories.length > 0) {
      result.memories.slice(0, 5).forEach((memory, index) => {
        console.log(`\n${index + 1}. ${memory.text}`);
      });
    } else {
      console.log('No memories returned.');
    }

    return result;
  } catch (error) {
    console.error(`Recall failed: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log('\n========================================');
  console.log('AUTICURE HINDSIGHT DEMO MEMORY SEED');
  console.log('========================================\n');

  if (!process.env.HINDSIGHT_API_KEY) {
    console.error(
      'ERROR: HINDSIGHT_API_KEY is missing from .env'
    );
    process.exit(1);
  }

  let total = 0;

  for (const [childId, child] of Object.entries(DEMO_MEMORIES)) {
    total += await seedChild(childId, child);
  }

  console.log('\n========================================');
  console.log(`TOTAL MEMORIES RETAINED: ${total}`);
  console.log('========================================');

  // Real Hindsight Recall tests
  await testRecall(
    'DEMO-A',
    'Liam R.',
    'What has helped Liam with transitions?'
  );

  await testRecall(
    'DEMO-B',
    'Ava K.',
    'What helps Ava stay engaged?'
  );

  await testRecall(
    'DEMO-C',
    'Noah T.',
    'What classroom environment has helped Noah?'
  );

  await testRecall(
    'DEMO-D',
    'Maya S.',
    'What helps Maya participate?'
  );

  // Isolation test
  console.log('\n========================================');
  console.log('CHILD ISOLATION TEST');
  console.log('========================================');

  const liamResult = await testRecall(
    'DEMO-A',
    'Liam R.',
    'visual schedule transition'
  );

  const avaResult = await testRecall(
    'DEMO-B',
    'Ava K.',
    'visual schedule transition'
  );

  console.log('\nIsolation test completed.');
  console.log(
    'Liam bank: auticure-child-DEMO-A'
  );
  console.log(
    'Ava bank: auticure-child-DEMO-B'
  );

  console.log('\n========================================');
  console.log('SEED COMPLETE');
  console.log('========================================');
}

main().catch((error) => {
  console.error('\nFATAL ERROR:', error);
  process.exit(1);
});