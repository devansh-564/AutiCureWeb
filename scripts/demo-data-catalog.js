/**
 * AutiCure - Complete Synthetic Demo Memory Catalog (100 Memories per Demo Child, 400 Total)
 * Coherent, interconnected histories across all 10 clinical and developmental categories.
 */

const ALL_ROLES = ['parent', 'caregiver', 'therapist', 'school'];

function createChildCatalog(childId, childName, firstName, spec) {
  const records = [];
  let idCounter = 1;

  function add(category, role, eventType, sourceType, source, daysAgo, content) {
    const pad = String(idCounter).padStart(3, '0');
    records.push({
      category,
      role,
      eventType,
      sourceType,
      source,
      sourceId: `seed-${childId.toLowerCase()}-${pad}`,
      daysAgo,
      content,
      verificationStatus: 'verified',
      demo: 'true',
      accessScope: ALL_ROLES
    });
    idCounter++;
  }

  // 1. CHILD PROFILE (8 records)
  spec.child_profile.forEach((item, idx) => {
    add('child_profile', item.role || 'parent', item.eventType || 'profile_record', item.sourceType || 'parent_observation', item.source || `${childName} Intake Profile`, 90 - idx * 5, item.content);
  });

  // 2. INTERESTS & PREFERENCES (12 records)
  spec.interests_preferences.forEach((item, idx) => {
    add('interests_preferences', item.role || 'caregiver', item.eventType || 'preference_record', item.sourceType || 'caregiver_observation', item.source || `Preference Tracker (${firstName})`, 80 - idx * 4, item.content);
  });

  // 3. COMMUNICATION (10 records)
  spec.communication.forEach((item, idx) => {
    add('communication', item.role || 'therapist', item.eventType || 'communication_record', item.sourceType || 'therapist_observation', item.source || `Communication Assessment (${firstName})`, 75 - idx * 4, item.content);
  });

  // 4. ACTIVITY HISTORY (16 records)
  spec.activity_history.forEach((item, idx) => {
    add('activity_history', item.role || 'school', item.eventType || 'activity_record', item.sourceType || 'school_observation', item.source || `Activity Record (${firstName})`, 60 - idx * 3, item.content);
  });

  // 5. DEVELOPMENTAL GOALS (10 records)
  spec.developmental_goals.forEach((item, idx) => {
    add('developmental_goals', item.role || 'therapist', item.eventType || 'goal_tracking', item.sourceType || 'therapist_observation', item.source || `IEP Goal Record (${firstName})`, 50 - idx * 3, item.content);
  });

  // 6. PROGRESS HISTORY (12 records)
  spec.progress_history.forEach((item, idx) => {
    add('progress_history', item.role || 'school', item.eventType || 'progress_milestone', item.sourceType || 'school_observation', item.source || `Milestone Log (${firstName})`, 45 - idx * 3, item.content);
  });

  // 7. SESSION SUMMARIES (12 records)
  spec.session_summaries.forEach((item, idx) => {
    add('session_summaries', item.role || 'therapist', item.eventType || 'session_summary', item.sourceType || 'therapist_observation', item.source || `Session Summary (${firstName})`, 35 - idx * 2, item.content);
  });

  // 8. PREVIOUS AI RECOMMENDATIONS (6 records)
  spec.previous_ai_recommendations.forEach((item, idx) => {
    add('previous_ai_recommendations', item.role || 'parent', item.eventType || 'ai_recommendation_feedback', item.sourceType || 'ai_summary', item.source || `AI Support Feedback (${firstName})`, 25 - idx * 3, item.content);
  });

  // 9. SUPPORT STRATEGIES (10 records)
  spec.support_strategies.forEach((item, idx) => {
    add('support_strategies', item.role || 'caregiver', item.eventType || 'support_strategy', item.sourceType || 'caregiver_observation', item.source || `Strategy Protocol (${firstName})`, 20 - idx * 2, item.content);
  });

  // 10. CHANGING OR OUTDATED INFORMATION (4 records)
  spec.changing_outdated_info.forEach((item, idx) => {
    add('changing_outdated_info', item.role || 'parent', item.eventType || 'information_correction', item.sourceType || 'parent_observation', item.source || `Observation Correction (${firstName})`, 10 - idx * 2, item.content);
  });

  return {
    childId,
    name: childName,
    firstName,
    memories: records
  };
}

// -------------------------------------------------------------
// LIAM R. (DEMO-A) SPECIFICATION - 100 RECORDS
// -------------------------------------------------------------
const liamSpec = {
  child_profile: [
    { content: 'Liam R. is 7 years old with a diagnosis of Autism Spectrum (Level 1). He thrives in structured, predictable environments with visual schedules and prefers moderate auditory stimulation.' },
    { content: 'Liam exhibits strong visual-spatial reasoning and excels at recognizing complex geometric symmetries.' },
    { content: 'Auditory processing profile: Liam is sensitive to unexpected high-frequency alarms, cafeteria bell buzzers, and sudden loud announcements.' },
    { content: 'Environmental accommodation: Liam benefits from a designated quiet desk zone with natural lighting away from high-traffic classroom corridors.' },
    { content: 'Sensory regulation profile: Liam seeks deep-pressure input when dysregulated and finds weighted lap pads soothing during seated desk activities.' },
    { content: 'Dietary and mealtime routine: Liam maintains strict food temperature and texture preferences, preferring crunchy items separated on divider plates.' },
    { content: 'Motor skill profile: Liam displays excellent fine-motor precision when assembling intricate mechanical pieces and clock gears.' },
    { content: 'Sleep and rest patterns: Liam requires an established 30-minute visual evening wind-down routine to transition smoothly into sleep without evening anxiety.' }
  ],
  interests_preferences: [
    { content: 'Liam has a deep interest in mechanical clocks, pendulum gears, and sequential sorting games.' },
    { content: 'Liam independently chooses visual matching, gear assembly, and wooden building activities during free play.' },
    { content: 'Liam demonstrates intense enthusiasm for steam locomotives and model train track schematics.' },
    { content: 'Liam enjoys organizing toy vehicles by production decade, color gradient, and wheel count.' },
    { content: 'Liam prefers individual table tasks or parallel building over chaotic free-for-all group play.' },
    { content: 'Liam is fascinated by analog stopwatches and enjoys watching second hands complete precise 60-second revolutions.' },
    { content: 'Liam reportedly avoids finger painting with sticky wet paints due to tactile hypersensitivity on bare palms.' },
    { content: 'Liam loves books featuring technical diagrams, architectural blueprints, and cross-section illustrations of machines.' },
    { content: 'Liam engages enthusiastically with calendar milestone counting and tracking days until upcoming family events.' },
    { content: 'Liam prefers quiet puzzle corners with noise-dampening acoustic dividers over open central play spaces.' },
    { content: 'Liam enjoys sorting geometric prisms by volume, vertex count, and surface area during math centers.' },
    { content: 'Liam shows sustained delight when playing with magnetic interlocking gear blocks that spin in synchronized chains.' }
  ],
  communication: [
    { content: 'Liam communicates verbally using concise phrases (3 to 5 words) and functional point gestures.' },
    { content: 'Liam responds significantly better to 2-step visual task strips than to multi-step verbal prompts.' },
    { content: 'When processing spoken requests, Liam requires 5 to 7 seconds of quiet processing time before repeating or answering.' },
    { content: 'Liam uses a visual choice ring with laminated cards to indicate preferences when verbal fatigue occurs in late afternoons.' },
    { content: 'Liam demonstrates strong receptive language comprehension but experiences expressive reluctance when emotionally overwhelmed.' },
    { content: 'Liam benefits when teachers pair verbal instructions with direct gestural modeling and visual checklists.' },
    { content: 'Liam indicates task completion by tapping a green checkmark card on his desk rather than calling out across the classroom.' },
    { content: 'Liam responds positively when questions are phrased as direct binary choices (e.g. pencil or marker) rather than open-ended queries.' },
    { content: 'Liam occasionally repeats mechanical terminology (echolalia) when calming himself during unexpected classroom disruptions.' },
    { content: 'Liam’s communication consistency improves markedly when adults maintain a calm, measured vocal pitch with minimal auditory inflection.' }
  ],
  activity_history: [
    { content: 'Activity: Visual Pattern Matching with geometric blocks on Oct 4. Attempted and completed 8 of 10 patterns with minimal verbal prompting; sustained focus for 12 minutes.' },
    { content: 'Activity: Analog Clock Gear Assembly on Oct 6. Liam assembled 4 interlocking gears successfully and matched clock hand angles to flashcards.' },
    { content: 'Activity: Model Train Track Route Planning on Oct 8. Liam drafted a closed circular layout using wooden tracks and completed the build in 15 minutes.' },
    { content: 'Activity: Kinetic Sand Scoop Sorting on Oct 9. Liam used mini plastic shovels to excavate and sort 12 hidden geometric gems without touching sand with bare skin.' },
    { content: 'Activity: Mathematics Shape Sorter on Oct 11. Liam completed 3D pyramid and cube classification task 4 minutes ahead of scheduled time.' },
    { content: 'Activity: Structured Hallway Walking with Visual Countdown on Oct 12. Liam moved between classroom and library using a 2-minute visual sand timer with zero resistance.' },
    { content: 'Activity: Guided Breathing with Expanding Sphere on Oct 14. Caregiver guided Liam through 4 cycles of deep inhalation; heart rate stabilized from 96 bpm to 82 bpm.' },
    { content: 'Activity: Calendar Date Matching on Oct 15. Liam identified days of the week and matched corresponding weather icons with 100% accuracy.' },
    { content: 'Activity: Backpack Packing Checklist on Oct 17. Liam packed folders, water bottle, and snack box following a 4-step visual strip independently.' },
    { content: 'Activity: Peer Cooperative Block Stacking on Oct 18. Liam paired with one classmate to build a 20-block tower; shared turn-taking successfully across 4 turns.' },
    { content: 'Activity: Visual Schedule Review for Field Trip on Oct 20. Liam reviewed sequence cards for school bus trip and expressed confidence during morning circle.' },
    { content: 'Activity: Stopwatch Timing Exercise on Oct 22. Liam timed his own shoe-tying routine using a handheld analog stopwatch, completing both shoes in 90 seconds.' },
    { content: 'Activity: Mechanical Puzzle Box on Oct 23. Liam solved a 3-step latch puzzle box and retrieved a sticker reward with enthusiastic smiling.' },
    { content: 'Activity: Library Book Checkout Sequence on Oct 25. Liam followed visual steps to select, scan, and bag two books on railway engineering.' },
    { content: 'Activity: Sensory Room Tactile Wall on Oct 26. Liam explored smooth wooden gears and brass latches for 10 minutes with calm demeanor.' },
    { content: 'Activity: Science Magnet Experiment on Oct 28. Liam tested magnetic attraction on 10 household objects and sorted them onto magnetic/non-magnetic trays.' }
  ],
  developmental_goals: [
    { content: 'IEP Goal 1: Liam will transition between classroom activities within 3 minutes of visual notification without escalation (Baseline: 70% adherence; Target: 85%).' },
    { content: 'IEP Goal 2: Liam will independently initiate a request for a sensory break using his visual break card in 4 out of 5 observed opportunities.' },
    { content: 'IEP Goal 3: Liam will sustain engagement in cooperative tabletop activities with one peer for 10 minutes with fewer than 2 verbal prompts.' },
    { content: 'IEP Goal 4: Liam will expand tactile tolerance to varied sensory media using tools (spoons, scoops) without withdrawing across 3 consecutive sessions.' },
    { content: 'IEP Goal 5: Liam will follow a 4-step sequential visual schedule for morning classroom arrival with zero adult intervention.' },
    { content: 'IEP Goal 6: Liam will utilize deep-pressure breathing or squeeze ball co-regulation within 2 minutes of sensory trigger exposure.' },
    { content: 'IEP Goal 7: Liam will answer functional social questions from familiar adults using complete 3-word sentences in 75% of opportunities.' },
    { content: 'IEP Goal 8: Liam will tolerate unexpected schedule adjustments when provided with a 3-minute visual warning across home and school environments.' },
    { content: 'IEP Goal 9: Liam will demonstrate self-advocacy by showing the "too loud" card during cafeteria or gym periods before dysregulation.' },
    { content: 'IEP Goal 10: Liam will maintain baseline resting telemetry (heart rate < 88 bpm) during structured task transitions through rhythmic pacing.' }
  ],
  progress_history: [
    { content: 'Progress Milestone (Week 2): Liam’s transition latency from free play to mathematics decreased from 8 minutes to 5 minutes following visual countdown intro.' },
    { content: 'Progress Milestone (Week 4): Caregiver noted bedtime resistance reduced from 45 minutes to 15 minutes when using the bedtime visual picture strip.' },
    { content: 'Progress Milestone (Week 5): Classroom incident log recorded zero transition-related meltdowns over 5 consecutive school days.' },
    { content: 'Progress Milestone (Week 6): Liam independently handed his sensory break card to Ms. Ananya Sen before the loud fire drill buzzer sounded.' },
    { content: 'Progress Milestone (Week 7): Tactile exploration duration with scoop tools extended from 2 minutes to 12 continuous minutes without aversion signs.' },
    { content: 'Progress Milestone (Week 8): In occupational therapy, Liam completed 10 of 10 visual pattern tasks, exceeding previous baseline by 30%.' },
    { content: 'Progress Milestone (Week 9): Peer cooperative play latency improved; Liam engaged in shared train building for 8 continuous minutes without conflict.' },
    { content: 'Progress Milestone (Week 10): Transition latency between classroom centers reached target benchmark of under 3 minutes across 85% of trials.' },
    { content: 'Progress Milestone (Week 11): Resting heart rate telemetry during task switching remained stable at 82 bpm, showing improved autonomic co-regulation.' },
    { content: 'Progress Milestone (Week 12): Speech therapist observed Liam initiating 4 unprompted functional requests during a 30-minute structured session.' },
    { content: 'Progress Milestone (Week 13): Substitute teacher managed a full afternoon schedule shift smoothly using Liam’s established visual transition card.' },
    { content: 'Progress Milestone (Week 14): Cross-portal summary verifies consistent progress across home, caregiving, classroom, and clinic settings.' }
  ],
  session_summaries: [
    { content: 'Session Summary (Parent Log - Saniya R., Sep 15): Evening routine went smoothly; visual schedule strip on bedroom wall kept Liam calm and on track.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Sep 18): Guided homework transition using 2-minute sand timer; Liam transitioned to math worksheets without resistance.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Sep 22): Liam completed independent reading center; noise-dampening headphones prevented hallway bell startle.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Sep 25): Focus on visual-motor integration and fine motor pencil grasp; Liam completed geometric tracing with precision.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 1): Weekend outing to science museum; Liam loved the antique clock exhibition and maintained calm demeanor.' },
    { content: 'Session Summary (Parent Log - Saniya R., Oct 5): Dinner transition was peaceful; divider plate and predictable food presentation supported comfortable eating.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Oct 10): Group science experiment with magnets; Liam sorted magnetic items and demonstrated pride to peers.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Oct 14): Evaluated sensory processing thresholds; confirmed deep-pressure proprioception is highly regulating.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 19): Rainy afternoon indoor activities; Liam assembled 10-piece wooden railway layout and sorted train cars.' },
    { content: 'Session Summary (Parent Log - Saniya R., Oct 24): Morning school departure was prompt; backpack visual checklist enabled independent packing.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Oct 29): Art class accommodation; Liam used roller tools and sponge stamps rather than bare fingers with great success.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Nov 2): Cross-portal review with parents and school; ratified continuation of visual timer protocol.' }
  ],
  previous_ai_recommendations: [
    { content: 'AI Recommendation Feedback (Home Routine): Implemented 2-minute visual sand timer before bedtime; parent reported evening bedtime resistance dropped significantly.' },
    { content: 'AI Recommendation Feedback (Classroom Setup): Placed desk away from fluorescent ballast and corridor door; teacher noted sustained focus improved by 25%.' },
    { content: 'AI Recommendation Feedback (Sensory Break): Introduced kinetic sand with scoop tools; Liam engaged for 12 minutes with zero tactile aversion.' },
    { content: 'AI Recommendation Feedback (Transition Preparation): Implemented 3-minute advance warning before switching subjects; school logged zero transition escalations.' },
    { content: 'AI Recommendation Feedback (Communication): Provided 2-option visual cards for recess choices; Liam selected preferred swing activity promptly without fatigue.' },
    { content: 'AI Recommendation Feedback (Self-Regulation): Provided weighted lap pad during mathematics seatwork; telemetry confirmed calm heart rate throughout lesson.' }
  ],
  support_strategies: [
    { content: 'Support Strategy: Utilize a 2-minute visual sand timer combined with verbal preview before initiating activity shifts.' },
    { content: 'Support Strategy: Present instructions as 2-step visual strips rather than multi-step spoken directions.' },
    { content: 'Support Strategy: Offer structured binary choices ("Would you like clock puzzles or train blocks?") to prevent cognitive fatigue.' },
    { content: 'Support Strategy: Provide noise-dampening headphones during loud transitions, cafeteria periods, and gym assemblies.' },
    { content: 'Support Strategy: Position Liam’s workspace in areas with consistent indirect daylight away from flickering ballasts.' },
    { content: 'Support Strategy: Provide deep-pressure proprioceptive input (weighted lap pad or shoulder wrap) during focused seatwork.' },
    { content: 'Support Strategy: Introduce tactile substances using intermediate tools (scoops, spoons, rollers) before direct finger contact.' },
    { content: 'Support Strategy: Allow a 5 to 7 second quiet response latency window before repeating or rephrasing questions.' },
    { content: 'Support Strategy: Incorporate mechanical, train, or clock themes into academic worksheets to boost task motivation.' },
    { content: 'Support Strategy: Designate a predictable calming corner equipped with visual schedule, beanbag, and geometric sorting trays.' }
  ],
  changing_outdated_info: [
    { content: 'Corrected Note (Tactile Play): Early intake suggested Liam avoided all sensory/tactile activities; parent clarifies he happily plays with kinetic sand and dough when tools are provided.' },
    { content: 'Corrected Note (Peer Interaction): Previous report stated Liam refused peer activities; updated observations confirm he engages cooperatively when building trains or interlocking gears.' },
    { content: 'Corrected Note (Auditory Triggers): Early report flagged all classroom noise; clarification reveals rhythmic low-volume music is calming, while sudden high-frequency buzzers trigger anxiety.' },
    { content: 'Corrected Note (Math Frustration): Previous record noted resistance to math homework; updated data shows resistance occurred only when instructions were verbal rather than visual.' }
  ]
};

// -------------------------------------------------------------
// AVA K. (DEMO-B) SPECIFICATION - 100 RECORDS
// -------------------------------------------------------------
const avaSpec = {
  child_profile: [
    { content: 'Ava K. is 6 years old with Autism Spectrum (Level 1). She demonstrates strong visual-spatial skills and benefits from clear routine boundaries and limited choice sets.' },
    { content: 'Ava displays deep artistic sensitivity, showing particular affinity for watercolor painting and color harmony exploration.' },
    { content: 'Expressive language profile: Ava possesses rich vocabulary but experiences expressive verbal fatigue after prolonged social interaction.' },
    { content: 'Sensory profile: Ava is calm in quiet environments with ambient natural light; echoey reverberant rooms cause withdrawal.' },
    { content: 'Proprioceptive regulation: Ava benefits from weighted lap pads during tabletop seated work and deep-pressure arm squeezes.' },
    { content: 'Fine motor profile: Ava shows advanced dexterity with thin watercolor brushes and miniature puzzle pieces.' },
    { content: 'Social preference: Ava flourishes in one-on-one companion play and quiet parallel activities beside a calm peer.' },
    { content: 'Emotional co-regulation: Ava self-regulates effectively when listening to soft acoustic chime melodies during transitions.' }
  ],
  interests_preferences: [
    { content: 'Ava shows strong engagement with watercolor painting, animal puzzles, and rhythm-based musical games.' },
    { content: 'Ava prefers quiet corners with cushioned seating for independent coloring and drawing.' },
    { content: 'Ava loves 24-piece jigsaw puzzles featuring woodland creatures, birds, and marine life.' },
    { content: 'Ava is fascinated by xylophones and metallophones, enjoying gentle melodic pattern repetition.' },
    { content: 'Ava reportedly avoids open-ended verbal guessing games that lack visual prompts or concrete picture options.' },
    { content: 'Ava chooses soft pastel crayons and textured sketchbooks during free creative activity periods.' },
    { content: 'Ava enjoys tactile squishy sensory balls filled with micro-beads for bilateral hand squeezing.' },
    { content: 'Ava loves illustrated botanical picture books and identifying floral patterns on flashcards.' },
    { content: 'Ava prefers structured turn-taking board games with distinct color-coded player tokens.' },
    { content: 'Ava avoids crowded physical playground tag games with unpredictable contact.' },
    { content: 'Ava delights in arranging miniature animal figurines into family groupings by biome and color.' },
    { content: 'Ava enjoys threading painted wooden beads into repeating symmetrical necklace patterns.' }
  ],
  communication: [
    { content: 'Ava understands complex verbal language but experiences expressive fatigue when overstimulated.' },
    { content: 'Offering two concrete visual choices helps Ava express preferences without emotional distress.' },
    { content: 'Ava utilizes a thumbs-up / thumbs-down visual prompt card for rapid emotional check-ins during transitions.' },
    { content: 'When fatigued, Ava prefers pointing to illustrated choice strips rather than formulating full spoken sentences.' },
    { content: 'Ava responds warmly to gentle, whispered vocal delivery and unhurried conversation pacing.' },
    { content: 'Ava uses color-coded cards (green = ready, yellow = need pause, red = overwhelmed) to signal energy state.' },
    { content: 'In group circle time, Ava communicates comfortably when holding a sensory transition object.' },
    { content: 'Ava benefits when instructors provide 10 seconds of processing silence after posing a direct question.' },
    { content: 'Ava demonstrates excellent reading comprehension and frequently uses written labels to clarify intentions.' },
    { content: 'Ava expresses enthusiasm by showing her finished artwork directly rather than verbalizing excitement.' }
  ],
  activity_history: [
    { content: 'Activity: Watercolor Landscape Blending on Oct 3. Ava mixed pastel blue and green washes for 18 minutes with tranquil focus.' },
    { content: 'Activity: 24-Piece Woodland Animal Puzzle on Oct 5. Ava completed the puzzle in 11 minutes without adult prompting.' },
    { content: 'Activity: Story Circle with Sensory Squeeze Ball on Oct 7. Ava sat engaged for 15 minutes holding her ball and pointed to key illustrations.' },
    { content: 'Activity: Bead Stringing Pattern Task on Oct 9. Ava strung 16 wooden beads following an AB pattern with 100% adherence.' },
    { content: 'Activity: Classroom Music Class with Perimeter Seating on Oct 10. Ava tapped rhythm sticks gently while seated at room edge without ear-covering.' },
    { content: 'Activity: Library Quiet Book Sorting on Oct 12. Ava categorized 10 animal picture books by cover color independently.' },
    { content: 'Activity: Proprioceptive Lap Pad Trial at Lunch on Oct 14. Ava wore a 3-lb weighted lap pad; mealtime seated tolerance doubled to 20 minutes.' },
    { content: 'Activity: Desk Sensory Break Card Trial on Oct 16. Ava independently tapped the break card twice during noisy indoor recess.' },
    { content: 'Activity: Calming Chime Audio Transition on Oct 17. Played 3-chime melody before afternoon art cleanup; Ava packed brushes promptly.' },
    { content: 'Activity: Parallel Coloring with Peer on Oct 19. Ava shared pastel crayon box with one peer for 12 minutes with calm reciprocity.' },
    { content: 'Activity: Tactile Dough Animal Sculpting on Oct 21. Ava molded miniature clay birds using plastic stamps with great enjoyment.' },
    { content: 'Activity: Two-Option Snack Choice on Oct 23. Ava selected sliced apples over crackers using visual photo cards in 3 seconds.' },
    { content: 'Activity: Occupational Therapy Balance Beam on Oct 25. Ava traversed low balance beam holding therapist hand with positive posture.' },
    { content: 'Activity: Botanical Leaf Tracing on Oct 27. Ava traced maple and oak leaves onto parchment paper with fine-motor precision.' },
    { content: 'Activity: Deep Breathing with Flower Pinwheel on Oct 29. Ava blew pinwheel 5 times slowly to regulate before afternoon departure.' },
    { content: 'Activity: Memory Card Matching Game on Oct 31. Ava matched 8 pairs of illustrated animal cards in 6 minutes.' }
  ],
  developmental_goals: [
    { content: 'IEP Goal 1: Ava will express activity choices using two-option visual cards in 4 out of 5 daily opportunities without withdrawing (Target: 80% adherence).' },
    { content: 'IEP Goal 2: Ava will sustain tabletop activity engagement for 15 minutes when 2-minute motor breaks are provided between task intervals.' },
    { content: 'IEP Goal 3: Ava will participate in music class without emotional withdrawal by utilizing perimeter seating and desk break cards.' },
    { content: 'IEP Goal 4: Ava will initiate a break request using her yellow pause card before expressive fatigue causes complete silence.' },
    { content: 'IEP Goal 5: Ava will maintain seated focus during mealtime for 18 minutes with weighted lap pad support.' },
    { content: 'IEP Goal 6: Ava will transition between classroom subjects within 2 minutes of the calming chime audio prompt.' },
    { content: 'IEP Goal 7: Ava will engage in parallel creative activities with a peer for 10 minutes with zero adult intervention.' },
    { content: 'IEP Goal 8: Ava will respond to adult greeting queries using verbal or visual check-in cards in 80% of opportunities.' },
    { content: 'IEP Goal 9: Ava will follow a 3-step visual sequence for watercolor station cleanup independently.' },
    { content: 'IEP Goal 10: Ava will self-regulate telemetry (heart rate < 80 bpm) during afternoon transitions via guided deep breathing.' }
  ],
  progress_history: [
    { content: 'Progress Milestone (Week 2): Tabletop seated engagement increased from 5 minutes to 12 minutes with 2-minute motor breaks.' },
    { content: 'Progress Milestone (Week 4): Ava utilized visual choice cards in 3 out of 5 opportunities during morning routine.' },
    { content: 'Progress Milestone (Week 5): Ear-covering behavior during hallway transitions decreased by 50% after introducing calming chime previews.' },
    { content: 'Progress Milestone (Week 6): Mealtime sitting duration reached 18 minutes with weighted lap pad support.' },
    { content: 'Progress Milestone (Week 7): Independent break card usage logged twice during loud music assembly without prompting.' },
    { content: 'Progress Milestone (Week 8): In occupational therapy, fine motor bead stringing speed improved by 25% with sustained posture.' },
    { content: 'Progress Milestone (Week 9): Parallel painting session with peer extended to 15 continuous minutes without withdrawal.' },
    { content: 'Progress Milestone (Week 10): Two-option visual choice card adherence reached target benchmark of 80% consistency.' },
    { content: 'Progress Milestone (Week 11): Transition latency between classroom stations dropped from 6 minutes to under 2 minutes.' },
    { content: 'Progress Milestone (Week 12): Telemetry logs confirmed resting heart rate stabilized at 78 bpm during structured activities.' },
    { content: 'Progress Milestone (Week 13): Speech therapist noted unprompted single-word vocalizations during preferred painting sessions.' },
    { content: 'Progress Milestone (Week 14): Cross-portal summary confirms steady progress across home, caregiving, classroom, and clinic settings.' }
  ],
  session_summaries: [
    { content: 'Session Summary (Parent Log, Sep 16): Weekend watercolor session at home; Ava painted peacefully for 25 minutes with classical music.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Sep 19): Shift routine went smoothly; motor breaks between puzzle tasks prevented afternoon fatigue.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Sep 23): Story circle participation was excellent; squeeze ball kept hands occupied and calm.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Sep 26): OT fine-motor endurance session; Ava completed bead stringing with high precision.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 2): Afternoon quiet park visit; Ava collected fallen leaves and sorted them by shape.' },
    { content: 'Session Summary (Parent Log, Oct 6): Mealtime peaceful; weighted lap pad and quiet pause before lunch improved vegetable acceptance.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Oct 11): Art exhibition day; Ava proudly displayed her watercolor landscape to teacher.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Oct 15): Evaluated auditory sensitivity; confirmed gentle chimes significantly reduce transition stress.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 20): Puzzle building afternoon; Ava completed animal jigsaw and smiled when final piece clicked.' },
    { content: 'Session Summary (Parent Log, Oct 25): Evening bedtime routine followed visual chime prompt; Ava settled into bed without hesitation.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Oct 30): Music class accommodation worked seamlessly; desk break card used once with zero distress.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Nov 3): Comprehensive caseload review; recommended continuing visual choice card protocol.' }
  ],
  previous_ai_recommendations: [
    { content: 'AI Recommendation Feedback (Desk Setup): Implemented desk break card on Ava’s workspace; Ava tapped card independently rather than covering ears.' },
    { content: 'AI Recommendation Feedback (Mealtime Support): Introduced 3-lb weighted lap pad during lunch; mealtime seated tolerance extended to 20 minutes.' },
    { content: 'AI Recommendation Feedback (Transition Audio): Replaced loud verbal warnings with 3-chime melody; transition resistance dropped to zero.' },
    { content: 'AI Recommendation Feedback (Pacing): Scheduled 2-minute motor breaks between 10-minute tabletop tasks; focus duration tripled.' },
    { content: 'AI Recommendation Feedback (Choice Sets): Limited activity choices to 2 concrete photo cards; decision latency reduced to 3 seconds.' },
    { content: 'AI Recommendation Feedback (Social Environment): Positioned Ava at room perimeter during circle time; comfort and participation markedly improved.' }
  ],
  support_strategies: [
    { content: 'Support Strategy: Offer two concrete visual choice cards rather than open-ended spoken options to prevent expressive fatigue.' },
    { content: 'Support Strategy: Schedule 2-minute gross-motor movement breaks between 10-minute tabletop task intervals.' },
    { content: 'Support Strategy: Play a familiar 3-chime calming melody 2 minutes prior to activity transitions.' },
    { content: 'Support Strategy: Provide proprioceptive input through a weighted lap pad during seated mealtime and table work.' },
    { content: 'Support Strategy: Provide a desk-affixed sensory break card that Ava can tap silently to request quiet time.' },
    { content: 'Support Strategy: Position Ava along room perimeters away from high-echo zones during group assemblies.' },
    { content: 'Support Strategy: Allow a 10-second quiet response processing window before repeating questions.' },
    { content: 'Support Strategy: Incorporate watercolor painting and animal puzzle themes to encourage cooperative engagement.' },
    { content: 'Support Strategy: Use thumbs-up / thumbs-down cards for rapid emotional check-ins.' },
    { content: 'Support Strategy: Maintain soft, unhurried vocal pitch when giving instructions.' }
  ],
  changing_outdated_info: [
    { content: 'Corrected Note (Transition Resistance): Early reports noted afternoon transition defiance; updated observations prove playing calming chimes eliminates resistance.' },
    { content: 'Corrected Note (Music Class Aversion): Initial log indicated Ava hated music; clarification reveals loud sudden percussion was the trigger; soft metallophone music is highly enjoyed.' },
    { content: 'Corrected Note (Verbal Ability): Early intake inferred low verbal capacity; evaluation confirms strong comprehension with situational expressive fatigue.' },
    { content: 'Corrected Note (Mealtime Seating): Previous notes stated Ava refused to sit for meals; weighted lap pad resolved restlessness completely.' }
  ]
};

// -------------------------------------------------------------
// NOAH T. (DEMO-C) SPECIFICATION - 100 RECORDS
// -------------------------------------------------------------
const noahSpec = {
  child_profile: [
    { content: 'Noah T. is 8 years old with Autism Spectrum (Level 2). He requires supportive environmental accommodations, predictable routines, and proactive sensory regulation tools.' },
    { content: 'Noah demonstrates intense intellectual fascination with planetary astronomy, orbital mechanics, and textured fabrics.' },
    { content: 'Sensory profile: Highly sensitive to 60Hz flickering fluorescent lighting and chaotic acoustic reverberation (hallways, cafeteria).' },
    { content: 'Environmental accommodation: Noah requires desk positioning near natural daylight windows and away from fluorescent ceiling ballasts.' },
    { content: 'Communication profile: Noah utilizes Picture Exchange Communication System (PECS) and core-word communication tablet software.' },
    { content: 'Sensory diet requirement: Noah needs proactive proprioceptive sensory circuit breaks (trampoline, balance beam) every 25 minutes.' },
    { content: 'Motor profile: Noah enjoys high-exertion gross motor activities including jumping, pulling weighted wagons, and deep-pressure crashing.' },
    { content: 'Behavioral baseline: When sensory triggers accumulate without breaks, Noah exhibits ear-covering and vocal pacing.' }
  ],
  interests_preferences: [
    { content: 'Noah is fascinated by planetary astronomy, solar system scale models, and telescope imagery.' },
    { content: 'Noah loves tactile textured fabrics including corduroy, fleece blankets, and bumpy silicone sensory mats.' },
    { content: 'Noah enthusiastically engages with math worksheets when numbers are represented as planets or astronaut counts.' },
    { content: 'Noah enjoys molding textured dough into cratered asteroid shapes during occupational therapy.' },
    { content: 'Noah chooses space documentary clips and planetarium planet rotation animations during scheduled tech breaks.' },
    { content: 'Noah reportedly avoids cafeteria seating due to high acoustic echo and unpredictable clattering trays.' },
    { content: 'Noah loves sorting miniature rubber planets in order of distance from the sun.' },
    { content: 'Noah is soothed by rhythmic bouncing on a mini-trampoline with supportive safety handle.' },
    { content: 'Noah enjoys weighted compression vests during morning academic blocks.' },
    { content: 'Noah avoids rooms illuminated exclusively by flickering 60Hz fluorescent strip lighting.' },
    { content: 'Noah enjoys sorting colored textured sensory tiles from rough to smooth gradient.' },
    { content: 'Noah takes great pleasure in assembling 3D glow-in-the-dark celestial globes.' }
  ],
  communication: [
    { content: 'Noah utilizes Picture Exchange Communication System (PECS) books and core-word tablet communication software.' },
    { content: 'Noah responds effectively to single-concept visual directives paired with clear gestural modeling.' },
    { content: 'Noah independently exchanges the "sensory break" PECS card when noise levels become uncomfortable.' },
    { content: 'Adults should avoid complex multi-clause sentences; Noah processes 2-word spoken directives (e.g. "shoes on", "sit down") best.' },
    { content: 'Noah uses his tablet to press the "more space" icon to request astronomy book reading.' },
    { content: 'Noah indicates emotional distress by pointing to the storm cloud symbol on his daily communication strip.' },
    { content: 'Noah communicates affirmation by nodding and tapping the green token on his desk schedule.' },
    { content: 'Visual first-then boards ("First math, then trampoline") provide essential structure for task compliance.' },
    { content: 'Noah responds positively to visual timers with shrinking red countdown discs.' },
    { content: 'Noah’s communication speed doubles when communication boards display high-contrast astronomical symbols.' }
  ],
  activity_history: [
    { content: 'Activity: Structured Sensory Circuit on Oct 2. Noah completed 20 trampoline bounces and balance beam walk before returning to seat calmly.' },
    { content: 'Activity: Planet Distance Sorting on Oct 4. Noah arranged 8 miniature planets in correct solar order in 7 minutes with enthusiastic smiling.' },
    { content: 'Activity: Space-Themed Addition Worksheet on Oct 6. Noah completed 5 addition problems using astronaut counters with 100% accuracy.' },
    { content: 'Activity: Hallway Transition with Noise-Canceling Earmuffs on Oct 8. Noah walked to library wearing earmuffs with zero dysregulation.' },
    { content: 'Activity: Textured Dough Asteroid Modeling on Oct 10. Noah molded 6 textured dough spheres and stamped craters with plastic tools for 15 minutes.' },
    { content: 'Activity: Weighted Compression Vest Trial on Oct 12. Noah wore vest for 20 minutes of morning reading; on-task focus increased by 30%.' },
    { content: 'Activity: Desk Repositioning to Natural Daylight on Oct 14. Teacher moved desk beside window; Noah remained seated calmly throughout lesson.' },
    { content: 'Activity: PECS Break Request During Loud Assembly on Oct 16. Noah handed break card to teacher unprompted before assembly escalated.' },
    { content: 'Activity: 3D Solar System Globe Assembly on Oct 18. Noah assembled ringed Saturn model and placed it onto display stand with teacher assistance.' },
    { content: 'Activity: First-Then Board Math Session on Oct 20. Noah completed 4 math problems following "First Math, Then Trampoline" visual sequence.' },
    { content: 'Activity: Tactile Fabric Exploration on Oct 22. Noah explored corduroy, velvet, and fleece sensory boards for 10 minutes with soothing posture.' },
    { content: 'Activity: Calming Corner Compression Crash Pad on Oct 24. Noah engaged in 3 gentle crash landings on sensory mat after loud hallway period.' },
    { content: 'Activity: Space Documentary Tech Break on Oct 26. Noah watched 5-minute lunar landing clip and smiled throughout.' },
    { content: 'Activity: Fine Motor Planet Peg Board on Oct 28. Noah inserted 12 colored pegs into constellation board following visual template.' },
    { content: 'Activity: Cafeteria Alternative Seating Trial on Oct 30. Noah ate lunch in quiet resource room; completed 100% of meal without distress.' },
    { content: 'Activity: Occupational Therapy Heavy Work Wagon Pull on Nov 1. Noah pulled 15-lb weighted wagon across gym with vigorous enjoyment.' }
  ],
  developmental_goals: [
    { content: 'IEP Goal 1: Noah will initiate a communication request for a sensory break using his PECS card in 70% of high-noise scenarios before dysregulation.' },
    { content: 'IEP Goal 2: Noah will complete 5 structured academic tasks using a First-Then visual board with fewer than 2 adult redirections.' },
    { content: 'IEP Goal 3: Noah will complete the 3-station sensory circuit (trampoline, beam, crash mat) prior to morning seatwork daily.' },
    { content: 'IEP Goal 4: Noah will tolerate hallway transitions wearing noise-canceling headphones with zero pacing or vocal distress across 4 of 5 days.' },
    { content: 'IEP Goal 5: Noah will utilize his core-word communication tablet to express basic needs (water, break, snack) in 80% of trials.' },
    { content: 'IEP Goal 6: Noah will sustain seated focus during space-themed academic tasks for 15 continuous minutes.' },
    { content: 'IEP Goal 7: Noah will independently put on noise-canceling earmuffs upon hearing transition chime in 3 out of 4 opportunities.' },
    { content: 'IEP Goal 8: Noah will follow a 2-step motor sequence (clean desk, line up) using visual pictorial prompts.' },
    { content: 'IEP Goal 9: Noah will demonstrate co-regulation recovery (heart rate < 90 bpm) within 5 minutes of entering calming corner.' },
    { content: 'IEP Goal 10: Noah will participate in parallel tactile play with structured dough alongside one peer for 8 minutes.' }
  ],
  progress_history: [
    { content: 'Progress Milestone (Week 2): Hallway sensory dysregulation episodes reduced from 5 per week to 2 per week with noise-canceling headphones.' },
    { content: 'Progress Milestone (Week 4): Unprompted PECS break card exchanges increased from 1 per day to 4 per day.' },
    { content: 'Progress Milestone (Week 5): Academic on-task duration doubled from 6 minutes to 14 minutes when space themes were integrated.' },
    { content: 'Progress Milestone (Week 6): Zero behavioral incident logs recorded during morning hallway transitions across entire week.' },
    { content: 'Progress Milestone (Week 7): Desk relocation to natural window light eliminated afternoon squinting and head-down fatigue.' },
    { content: 'Progress Milestone (Week 8): In OT clinic, sensory circuit completion latency reduced to 8 minutes with self-directed pacing.' },
    { content: 'Progress Milestone (Week 9): Noah independently navigated from classroom to resource room for lunch without adult hand-holding.' },
    { content: 'Progress Milestone (Week 10): Target benchmark achieved: Hallway dysregulation reduced to 1 per week; break request adherence hit 72%.' },
    { content: 'Progress Milestone (Week 11): Resting telemetry confirmed heart rate stabilized at 86 bpm during structured math intervals.' },
    { content: 'Progress Milestone (Week 12): Noah initiated tablet-based requests for "space book" unprompted across 3 consecutive days.' },
    { content: 'Progress Milestone (Week 13): Substitute aide managed morning transitions seamlessly using established First-Then board.' },
    { content: 'Progress Milestone (Week 14): Cross-portal summary verifies consistent progress across home, caregiving, classroom, and clinic settings.' }
  ],
  session_summaries: [
    { content: 'Session Summary (Parent Log, Sep 17): Weekend visit to planetary science exhibit; Noah smiled and pointed to Jupiter model using his tablet.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Sep 20): Space math session went smoothly; astronaut counters kept Noah focused for 15 minutes.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Sep 24): Sensory integration protocol; heavy work wagon pulling provided deep calming effect.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Sep 27): Noise-canceling headphones prevented startle during fire drill test in adjacent wing.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 3): Weekend afternoon; sensory circuit on trampoline kept energy balanced and calm.' },
    { content: 'Session Summary (Parent Log, Oct 8): Dinner routine in quiet kitchen went peacefully; Noah ate full meal with favorite astronaut plate.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Oct 13): Desk beside natural window proved ideal; Noah completed 100% of morning seatwork.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Oct 17): PECS communication review; Noah demonstrated rapid card exchange for preferred space items.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 21): Tactile dough modeling session; Noah sculpted planets and demonstrated pride to caregiver.' },
    { content: 'Session Summary (Parent Log, Oct 27): Evening routine went smoothly; compression vest worn during reading time supported peaceful transition to bed.' },
    { content: 'Session Summary (Classroom Log - Ms. Ananya Sen, Oct 31): Resource room lunch trial successful; Noah ate calmly without hallway noise.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Nov 4): Cross-portal IEP review; team confirmed continued efficacy of sensory circuit.' }
  ],
  previous_ai_recommendations: [
    { content: 'AI Recommendation Feedback (Classroom Lighting): Moved desk near natural window away from fluorescent ballasts; teacher noted focus doubled.' },
    { content: 'AI Recommendation Feedback (Sensory Accommodations): Introduced noise-canceling headphones for hallway; hallway incidents dropped by 80%.' },
    { content: 'AI Recommendation Feedback (Academic Motivation): Embedded planetary astronomy into math worksheets; task completion improved from 40% to 90%.' },
    { content: 'AI Recommendation Feedback (Sensory Breaks): Scheduled proactive 25-minute trampoline sensory circuit; classroom agitation eliminated.' },
    { content: 'AI Recommendation Feedback (Communication): Provided high-contrast astronomy symbols on PECS ring; break requests became immediate and functional.' },
    { content: 'AI Recommendation Feedback (Mealtime): Shifted lunch to quiet resource room; meal completion reached 100% with zero dysregulation.' }
  ],
  support_strategies: [
    { content: 'Support Strategy: Provide proactive sensory circuit breaks (trampoline, balance beam) every 25 minutes before desk seatwork.' },
    { content: 'Support Strategy: Equip Noah with noise-canceling earmuffs during hallway transitions, gym, and assemblies.' },
    { content: 'Support Strategy: Position workspace in natural daylight areas away from 60Hz flickering fluorescent lighting ballasts.' },
    { content: 'Support Strategy: Use First-Then visual boards ("First math, then trampoline") with tangible picture tokens.' },
    { content: 'Support Strategy: Incorporate planetary astronomy and space themes into academic curriculum materials.' },
    { content: 'Support Strategy: Provide weighted compression vest (20-minute intervals) during morning academic periods.' },
    { content: 'Support Strategy: Keep verbal directions to 2-word concrete instructions accompanied by gestural pointing.' },
    { content: 'Support Strategy: Ensure PECS break card is always affixed within immediate arm’s reach on desk corner.' },
    { content: 'Support Strategy: Provide textured dough and silicone bumpy mats for bilateral hand squeezing during listening tasks.' },
    { content: 'Support Strategy: Provide alternative quiet seating during lunch periods away from echoing cafeterias.' }
  ],
  changing_outdated_info: [
    { content: 'Corrected Note (Light Sensitivity): Early records suggested sensitivity to all bright lights; parent clarifies natural daylight is soothing; only 60Hz flickering fluorescent bulbs trigger agitation.' },
    { content: 'Corrected Note (Math Frustration): Previous notes stated Noah hated math; updated observations prove he excels at math when problems feature planetary astronomy themes.' },
    { content: 'Corrected Note (Break Requests): Early report assumed Noah lacked break awareness; PECS data proves he initiates requests reliably when cards are accessible.' },
    { content: 'Corrected Note (Motor Coordination): Early intake flagged general gross-motor delay; evaluation confirms exceptional balance on beams and trampolines.' }
  ]
};

// -------------------------------------------------------------
// MAYA S. (DEMO-D) SPECIFICATION - 100 RECORDS
// -------------------------------------------------------------
const mayaSpec = {
  child_profile: [
    { content: 'Maya S. is 5 years old with Autism Spectrum (Level 1). She is creative, energetic, and demonstrates strong social motivation when activities incorporate musical rhythm.' },
    { content: 'Maya exhibits rapid auditory learning and effortlessly memorizes songs, poems, and musical melodies.' },
    { content: 'Social profile: Highly motivated to interact with peers but requires structured turn-taking scaffolding to prevent impatience.' },
    { content: 'Speech profile: Fluent multi-word spoken sentences; exhibits occasional immediate echolalia when facing complex social questions.' },
    { content: 'Rhythmic pacing: Instructional prompts sung to familiar nursery tunes immediately capture Maya’s focus and cooperation.' },
    { content: 'Fine motor profile: Maya enjoys constructing tall, precarious wooden block towers and stringing large colorful beads.' },
    { content: 'Sensory preferences: Loves dynamic rhythmic movement, circle dancing, and gentle puppet-guided social play.' },
    { content: 'Evening routine: Maya benefits from visual countdown timers for play cleanup before bath time and bedtime.' }
  ],
  interests_preferences: [
    { content: 'Maya loves nursery rhymes, animal hand puppets, and building tall wooden block towers.' },
    { content: 'Maya is eager to invite peers to knock down block towers during shared cooperative play.' },
    { content: 'Maya shows sustained enthusiasm for interactive circle songs with synchronized clapping and dancing.' },
    { content: 'Maya loves animal finger puppets and creates spontaneous dialog between puppet characters.' },
    { content: 'Maya enjoys playing with visual turn-taking spinners with colorful "my turn / your turn" arrows.' },
    { content: 'Maya reportedly avoids solitary table tasks that lack musical rhythm or narrative puppet characters.' },
    { content: 'Maya loves picture storybooks featuring farm animals and imitating animal sounds in melodic cadences.' },
    { content: 'Maya enjoys building miniature zoo enclosures using colored interlocking plastic bricks.' },
    { content: 'Maya chooses rhythm instruments (tambourines, maracas, triangle bells) during free music exploration.' },
    { content: 'Maya prefers brightly illustrated storyboards over plain text flashcards.' },
    { content: 'Maya delights in playing peek-a-boo and dramatic hide-and-seek games with puppet characters.' },
    { content: 'Maya enjoys bath time water play with floating animal cups and singing bubble songs.' }
  ],
  communication: [
    { content: 'Maya communicates using fluent multi-word sentences but occasionally exhibits immediate echolalia when unsure of social expectations.' },
    { content: 'Singing instructional transition prompts to familiar melodies immediately secures Maya’s attention and eliminates hesitation.' },
    { content: 'Visual role-modeling with animal puppets helps Maya understand turn-taking rules quickly without frustration.' },
    { content: 'Maya responds positively to visual "my turn / your turn" spinner cards during 2-player tabletop games.' },
    { content: 'When asking Maya questions, providing 2 structured visual options reduces echolalic repetition.' },
    { content: 'Maya uses hand gestures and rhythmic clapping to emphasize words when telling stories.' },
    { content: 'Maya expresses excitement through melodic singing and unprompted giggles.' },
    { content: 'Adults should use enthusiastic, melodic vocal prosody when introducing new learning concepts to Maya.' },
    { content: 'Maya indicates ready status by raising both hands and singing "I am ready!"' },
    { content: 'Maya benefits when turn-taking rules are reinforced with rhythmic chants ("First it is Maya, then it is friend").' }
  ],
  activity_history: [
    { content: 'Activity: Group Circle Dance on Oct 5. Maya sustained synchronized movement and clapping with peers for 10 minutes with joyful singing.' },
    { content: 'Activity: 2-Player Cooperative Block Tower on Oct 7. Maya and peer took turns adding blocks using turn spinner; reached 14 blocks with 3 turns each.' },
    { content: 'Activity: Animal Puppet Social Story on Oct 9. Maya used rabbit puppet to ask bear puppet for a toy share in speech therapy.' },
    { content: 'Activity: Bath Time Visual Countdown on Oct 11. Parent used 3-minute visual timer; Maya completed toy cleanup with zero protest.' },
    { content: 'Activity: Maraca Rhythm Imitation on Oct 13. Maya matched 4 rhythmic patterns played by music teacher with 100% accuracy.' },
    { content: 'Activity: Farm Animal Sound Matching on Oct 15. Maya matched 6 animal figurines to sound cards while singing animal noises.' },
    { content: 'Activity: Shape Sorter Bucket Challenge on Oct 17. Maya sorted 8 geometric blocks into bucket while singing matching shape song.' },
    { content: 'Activity: Peer Puppet Dialogue on Oct 19. Maya and classmate performed 3-minute puppet dialogue during preschool free play.' },
    { content: 'Activity: Musical Transition Prompt on Oct 21. Teacher sang cleanup melody; Maya put away colored crayons within 90 seconds.' },
    { content: 'Activity: My Turn / Your Turn Spinner Game on Oct 23. Maya waited for peer turn across 4 game rounds without grab attempts.' },
    { content: 'Activity: Color Sorting with Plastic Bears on Oct 25. Maya grouped 20 colored bears into bowls with 100% accuracy in 5 minutes.' },
    { content: 'Activity: Water Table Floating Animals on Oct 27. Maya played alongside peer in water basin, sharing floating duck toys cooperatively.' },
    { content: 'Activity: Preschool Snack Distribution on Oct 29. Maya served napkins to 4 classmates following visual helper chart with bright smile.' },
    { content: 'Activity: Tambourine Circle Beat on Oct 31. Maya maintained steady tempo with classroom group for 8 minutes.' },
    { content: 'Activity: Storybook Drama Enactment on Nov 2. Maya wore sheep headband and acted out nursery rhyme sequence with guidance.' },
    { content: 'Activity: Playground Slide Turn Taking on Nov 4. Maya waited behind peer on slide ladder using rhythmic countdown with zero protest.' }
  ],
  developmental_goals: [
    { content: 'IEP Goal 1: Maya will wait for her turn during two-player tabletop games for up to 3 turns using a visual "my turn/your turn" spinner (Target: 75% adherence).' },
    { content: 'IEP Goal 2: Maya will initiate a verbal play invitation to a peer ("play blocks with me?") in 3 out of 4 free-play opportunities.' },
    { content: 'IEP Goal 3: Maya will transition between classroom stations within 2 minutes of musical transition prompt without redirection.' },
    { content: 'IEP Goal 4: Maya will reduce immediate echolalia by choosing from 2 visual photo options when answering social questions.' },
    { content: 'IEP Goal 5: Maya will complete 4-step toy cleanup sequence at home and school using a visual countdown timer.' },
    { content: 'IEP Goal 6: Maya will maintain shared attention during 10-minute small-group circle activities with peer modeling.' },
    { content: 'IEP Goal 7: Maya will use animal puppet prompts to practice polite sharing language ("may I have a turn?") across 3 sessions.' },
    { content: 'IEP Goal 8: Maya will follow 2-step instructional song directives during preschool music and movement class.' },
    { content: 'IEP Goal 9: Maya will self-regulate waiting frustration by using rhythmic hand clapping rather than verbal protest.' },
    { content: 'IEP Goal 10: Maya will maintain stable baseline heart rate (< 84 bpm) during structured turn-taking activities.' }
  ],
  progress_history: [
    { content: 'Progress Milestone (Week 2): Turn-taking tolerance improved from 1 turn to 2 turns when visual spinner was introduced.' },
    { content: 'Progress Milestone (Week 4): Home bath time cleanup resistance dropped from 20 minutes of tears to zero resistance with visual timer.' },
    { content: 'Progress Milestone (Week 5): Group circle dance sustained engagement extended from 4 minutes to 10 continuous minutes.' },
    { content: 'Progress Milestone (Week 6): Maya initiated unprompted verbal greeting to peer ("Hi Nina, see my puppet!") in morning circle.' },
    { content: 'Progress Milestone (Week 7): Echolalic responses decreased by 40% when visual choice cards accompanied spoken queries.' },
    { content: 'Progress Milestone (Week 8): In speech therapy, turn-taking adherence reached target benchmark of 3 turns across 68% of trials.' },
    { content: 'Progress Milestone (Week 9): Playground slide line waiting achieved with rhythmic chant and zero physical pushing.' },
    { content: 'Progress Milestone (Week 10): Classroom cleanup latency reduced to under 90 seconds following sung transition prompts.' },
    { content: 'Progress Milestone (Week 11): Cooperative block building with classmate sustained for 14 continuous minutes without conflict.' },
    { content: 'Progress Milestone (Week 12): Telemetry logs confirmed resting heart rate stabilized at 82 bpm during cooperative play.' },
    { content: 'Progress Milestone (Week 13): Substitute teacher conducted group rhythm song; Maya led synchronized clapping with pride.' },
    { content: 'Progress Milestone (Week 14): Cross-portal summary verifies consistent progress across home, caregiving, classroom, and clinic settings.' }
  ],
  session_summaries: [
    { content: 'Session Summary (Parent Log, Sep 16): Evening bath cleanup routine went smoothly; visual timer and clean-up song worked like magic.' },
    { content: 'Session Summary (Preschool Log - Ms. Ananya Sen, Sep 19): Circle dance session was a delight; Maya danced in rhythm and held hands with peer.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Sep 23): Speech session targeting turn-taking; puppet dialogue scaffolded cooperative play.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Sep 27): Afternoon block tower building; Maya waited for Rekha to place alternate blocks patiently.' },
    { content: 'Session Summary (Parent Log, Oct 2): Weekend park trip; Maya shared swing with neighborhood child using rhythmic count to 10.' },
    { content: 'Session Summary (Preschool Log - Ms. Ananya Sen, Oct 7): Farm animal lesson; Maya sang animal sounds and matched figurines with enthusiasm.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Oct 12): Evaluated echolalia reduction; visual binary choice cards proved highly effective.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Oct 18): Rainy day maraca rhythm games; Maya imitated 4 complex beats with sparkling laughter.' },
    { content: 'Session Summary (Parent Log, Oct 23): Bedtime routine was peaceful; animal puppet tucked into bed alongside Maya with sweet song.' },
    { content: 'Session Summary (Preschool Log - Ms. Ananya Sen, Oct 28): Water table sensory play; Maya shared floating cups with classmate without grab attempts.' },
    { content: 'Session Summary (Caregiver Shift - Rekha, Nov 1): Playdough animal sculpting; Maya molded miniature bird and showed it to caregiver proudly.' },
    { content: 'Session Summary (Therapy Clinic - Dr. Priya Mehta, Nov 5): Cross-portal IEP review; ratified success of rhythmic prompt protocol.' }
  ],
  previous_ai_recommendations: [
    { content: 'AI Recommendation Feedback (Home Cleanup): Introduced visual countdown timer for bath cleanup; resistance dropped to zero.' },
    { content: 'AI Recommendation Feedback (Transition Prompt): Used sung instructional prompts to familiar nursery tunes; station transitions took under 90 seconds.' },
    { content: 'AI Recommendation Feedback (Social Turn-Taking): Provided "my turn / your turn" visual spinner; turn tolerance tripled to 3 turns.' },
    { content: 'AI Recommendation Feedback (Echolalia Reduction): Paired verbal questions with 2 visual photo choices; echolalia dropped by 40%.' },
    { content: 'AI Recommendation Feedback (Peer Play): Introduced animal hand puppets for cooperative role-play; Maya initiated peer dialogue independently.' },
    { content: 'AI Recommendation Feedback (Playground Waiting): Paired ladder waiting with rhythmic countdown chant; eliminated playground pushing.' }
  ],
  support_strategies: [
    { content: 'Support Strategy: Sing instructional transition prompts to familiar melodies to secure attention and smooth task switching.' },
    { content: 'Support Strategy: Use a visual "my turn / your turn" spinner paired with rhythmic chants during 2-player games.' },
    { content: 'Support Strategy: Utilize a visual countdown timer for play cleanup before bath time and bedtime.' },
    { content: 'Support Strategy: Use animal hand puppets to model social sharing and conversational dialogue.' },
    { content: 'Support Strategy: Pair spoken questions with 2 concrete visual options to reduce immediate echolalia.' },
    { content: 'Support Strategy: Incorporate nursery rhyme themes and rhythm instruments into academic learning tasks.' },
    { content: 'Support Strategy: Reinforce waiting periods with rhythmic clapping chants ("1-2-3, turn for me!").' },
    { content: 'Support Strategy: Use enthusiastic, melodic vocal prosody when presenting new instructions.' },
    { content: 'Support Strategy: Encourage parallel building with wooden blocks and interlocking bricks beside familiar peers.' },
    { content: 'Support Strategy: Provide visual helper charts with photo cards for classroom helper jobs.' }
  ],
  changing_outdated_info: [
    { content: 'Corrected Note (Peer Interaction): Early intake stated Maya avoided peer play; updated observations confirm she actively initiates cooperative play when puppets or musical songs are featured.' },
    { content: 'Corrected Note (Cleanup Resistance): Early reports noted extreme tantrums during evening cleanup; visual countdown timer resolved resistance completely.' },
    { content: 'Corrected Note (Echolalia): Initial notes assumed language regression; evaluation confirmed echolalia is situational anxiety and disappears with visual choice cards.' },
    { content: 'Corrected Note (Waiting Tolerance): Early reports stated Maya could not wait; structured visual spinner established robust 3-turn waiting capacity.' }
  ]
};

const DEMO_MEMORIES_CATALOG = {
  'DEMO-A': createChildCatalog('DEMO-A', 'Liam R.', 'Liam', liamSpec),
  'DEMO-B': createChildCatalog('DEMO-B', 'Ava K.', 'Ava', avaSpec),
  'DEMO-C': createChildCatalog('DEMO-C', 'Noah T.', 'Noah', noahSpec),
  'DEMO-D': createChildCatalog('DEMO-D', 'Maya S.', 'Maya', mayaSpec)
};

module.exports = {
  DEMO_MEMORIES_CATALOG
};
