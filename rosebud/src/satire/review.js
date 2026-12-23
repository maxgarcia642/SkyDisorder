// SkyDisorder — The quarterly review.

// ── END SPOONS ───────────────────────────────────────────────────────────────
// QUARTERLY_TEMPLATES: starter pool, expanded by Prompt 15 (GP-4).
// Each template: { id, karenLine, metricRoast[], vulnerabilityBeat?, standingMap? }
// standingMap keys MUST be frozen faction keys.
const QUARTERLY_TEMPLATES = [
  {
    id: 'qr_default_01',
    karenLine: "Per my last memo, which I accept you have not read: your performance this quarter was, and I quote the dashboard, 'present.' Let us discuss what that means going forward.",
    metricRoast: ["Stakeholder delight: immeasurable, and not in the good way.", "Velocity: the board has asked me to stop using that word."],
    standingMap: { CommitteeUnnecessarySynergy: 3 }
  },
  {
    id: 'qr_default_02',
    karenLine: "I have reviewed your metrics. I have also reviewed my life choices. Both require further action.",
    metricRoast: ["Your burn rate is, technically, a strategy.", "NPS: the survey was sent. Responses are pending. They have been pending since Q2."],
    standingMap: { PredictiveCompliance: 2 }
  },
  {
    id: 'qr_default_03',
    karenLine: "Congratulations on completing another quarter. The Committee has convened, reviewed the numbers, and agreed to disagree about what the numbers mean.",
    metricRoast: ["Compliance: aspirational.", "Runway: the board prefers not to discuss it at this time."],
    vulnerabilityBeat: "...I used to believe in these dashboards. (pause) I still do. That is the problem.",
    standingMap: { CommitteeUnnecessarySynergy: 2, NativeHollows: 1 }
  },
  {
    id: 'qr_synergy_04',
    karenLine: "Your 'synergy' this quarter was, and I quote my own notes, 'attempted.' The Committee has issued a Certificate of Attempted Synergy. It is not a compliment.",
    metricRoast: ["Output: directionally correct, if you squint.", "Collaboration score: one person said 'sure' in Slack. That counts."],
    standingMap: { CommitteeUnnecessarySynergy: 5, Vastcart: -2 }
  },
  {
    id: 'qr_compliance_05',
    karenLine: "Magistrate Ledger has requested a copy of your roadmap. He has also requested that it contain, and I am quoting directly, 'actual dates.' This is not a standard request. It is a warning.",
    metricRoast: ["Audit risk: elevated, though the audit team describes it as 'interesting.'", "Process adherence: the process was followed in spirit, if not in practice, form, or outcome."],
    standingMap: { PredictiveCompliance: -4, CommitteeUnnecessarySynergy: 2 }
  },
  // ── GP-4: THIRTY-PLUS QUARTERLY REVIEW TEMPLATES ──────────────────────────
  {
    id: 'qr_synergy_12',
    karenLine: "Per my last memo, which you will not have read: your 'synergy' this quarter was, and I quote my own dashboard, 'aspirational.' Let's circle back to your circling back.",
    metricRoast: [ "Stakeholder delight: pending.", "Velocity: spiritually present." ],
    vulnerabilityBeat: "...I used to believe in dashboards. (pause) I still do. That's the problem.",
    standingMap: { CommitteeUnnecessarySynergy: 5 }
  },
  {
    id: 'qr_vastcart_01',
    karenLine: "The Home Office has reviewed your vendor compliance score. They described it as 'courageous.' This is not a term Vastcart uses as a compliment.",
    metricRoast: [ "Margin compression: terrifying.", "Shelf stability: none." ],
    standingMap: { Vastcart: -8, CursorSpectacles: 3 }
  },
  {
    id: 'qr_forgeharvest_01',
    karenLine: "Your throughput this quarter resembled a clogged conveyor belt. The Noble Order of Forgeharvest has asked me to remind you that time is poultry, and poultry is money.",
    metricRoast: [ "Efficiency: anecdotal.", "Volume: artisanal." ],
    standingMap: { Forgeharvest: -6, NativeHollows: 4 }
  },
  {
    id: 'qr_crow_01',
    karenLine: "Lord Buzzwick's analytics indicate your heart rate spikes whenever I mention the burn rate. Let us discuss the burn rate.",
    metricRoast: [ "Data collection: invasive but unprofitable.", "Privacy compliance: accidentally stellar." ],
    vulnerabilityBeat: "...Do the crows watch me while I sleep? I feel like they do.",
    standingMap: { MechanicalCrow: 5, PredictiveCompliance: -2 }
  },
  {
    id: 'qr_coastal_01',
    karenLine: "The Contrarian Baron has praised your performance. Given that he invests exclusively in failures that sound smart, I advise you to panic.",
    metricRoast: [ "Consensus alignment: zero.", "Alpha generation: negative, but boldly so." ],
    standingMap: { CoastalShadow: 8, NativeHollows: -5 }
  },
  {
    id: 'qr_farmable_01',
    karenLine: "Brother Tillage has inquired about your 'soil engagement.' I told him you occasionally hit the ground with a metal stick. He was not satisfied.",
    metricRoast: [ "Fractional yield: entirely theoretical.", "Root depth: shallow." ],
    standingMap: { FarmableFractions: -4, Vastcart: 2 }
  },
  {
    id: 'qr_predictive_01',
    karenLine: "Magistrate Ledger's algorithms have predicted your Q4 failure with 98% certainty. I am required to schedule your exit interview now to save time.",
    metricRoast: [ "Predictability: tragically high.", "Form submission rate: abysmal." ],
    standingMap: { PredictiveCompliance: -10, CommitteeUnnecessarySynergy: -4 }
  },
  {
    id: 'qr_algo_01',
    karenLine: "The Bespoke Apothecary has denied your request for a successful quarter. The denial is final and the appeals process is currently offline.",
    metricRoast: [ "Approval rate: mathematically impossible.", "Diagnostic clarity: opaque." ],
    vulnerabilityBeat: "...I tried to appeal a papercut once. The system suggested I amputate.",
    standingMap: { AlgorithmicApprovals: 6, NativeHollows: -3 }
  },
  {
    id: 'qr_cursor_01',
    karenLine: "The Confraternity has noted your lack of presence in the group chat. If you do not use at least three rocket emojis by Friday, you will be considered 'legacy tech.'",
    metricRoast: [ "Hype velocity: stagnant.", "Thought leadership: silent." ],
    standingMap: { CursorSpectacles: -8, MigratoryFounders: -4 }
  },
  {
    id: 'qr_migratory_01',
    karenLine: "The Devotional has described your strategy as 'too tethered to reality.' They suggest you pivot to something that doesn't actually exist.",
    metricRoast: [ "Tangibility: alarmingly high.", "Stealth coefficient: compromised." ],
    standingMap: { MigratoryFounders: -5, Forgeharvest: 4 }
  },
  {
    id: 'qr_native_01',
    karenLine: "Goodwife Henrietta asked if you are okay. When the local tea room pities a corporate entity, the corporate entity has fundamentally failed.",
    metricRoast: [ "Community impact: pitiable.", "Locally sourced dignity: depleted." ],
    standingMap: { NativeHollows: 8, Vastcart: -10 }
  },
  {
    id: 'qr_synergy_02',
    karenLine: "Sir Wastrel is thrilled. Your inability to generate positive cash flow is, in his words, 'a masterclass in structural poetry.'",
    metricRoast: [ "EBITDA: conceptual.", "Burn rate: spectacular." ],
    standingMap: { CommitteeUnnecessarySynergy: 12, PredictiveCompliance: -8 }
  },
  {
    id: 'qr_vastcart_02',
    karenLine: "The Home Office has noticed you using non-standard font sizes in your reports. This has been escalated to a Vice President.",
    metricRoast: [ "Formatting compliance: chaotic.", "Brand alignment: deeply offensive." ],
    standingMap: { Vastcart: -5, CursorSpectacles: 2 }
  },
  {
    id: 'qr_forgeharvest_02',
    karenLine: "Forgeharvest Provisions has categorized your recent swing as 'Grade D byproduct.' It is barely suitable for the secondary market.",
    metricRoast: [ "Trajectory: poultry-adjacent.", "Impact: soft." ],
    vulnerabilityBeat: "...I haven't eaten a chicken nugget in years. I know too much.",
    standingMap: { Forgeharvest: -4, NativeHollows: 2 }
  },
  {
    id: 'qr_crow_02',
    karenLine: "Lord Buzzwick requests that you smile more during your backswing. The drones find your current facial expressions 'unmarketable.'",
    metricRoast: [ "Aesthetic output: grim.", "Surveillance value: low." ],
    standingMap: { MechanicalCrow: -3, CoastalShadow: 2 }
  },
  {
    id: 'qr_farmable_02',
    karenLine: "Brother Tillage has offered to tokenize your poor performance and sell it as a cautionary asset. It is currently oversubscribed.",
    metricRoast: [ "Failure utility: surprisingly high.", "Growth mindset: barren." ],
    standingMap: { FarmableFractions: 6, PredictiveCompliance: -4 }
  },
  {
    id: 'qr_algo_02',
    karenLine: "The algorithm has determined that your recent bogeys were a pre-existing condition and are not covered by our synergy policy.",
    metricRoast: [ "Coverage: denied.", "Appeal status: laughed at by machines." ],
    standingMap: { AlgorithmicApprovals: 8, NativeHollows: -5 }
  },
  {
    id: 'qr_cursor_02',
    karenLine: "Your latest pitch deck was described by the Confraternity as 'text-heavy.' Please replace all words with gradients immediately.",
    metricRoast: [ "Visual disruption: lacking.", "Vibe check: failed." ],
    standingMap: { CursorSpectacles: -6, CommitteeUnnecessarySynergy: 4 }
  },
  {
    id: 'qr_migratory_02',
    karenLine: "The Devotional is concerned that you actually shipped a feature this quarter. This violates the core tenet of eternal potential.",
    metricRoast: [ "Delivery: unfortunately real.", "Mystique: shattered." ],
    standingMap: { MigratoryFounders: -8, Forgeharvest: 6 }
  },
  {
    id: 'qr_native_02',
    karenLine: "The locals have started a betting pool on when your runway ends. Goodwife Henrietta has the over.",
    metricRoast: [ "Community trust: speculative.", "Financial stability: an open joke." ],
    vulnerabilityBeat: "...I put twenty dollars on the under. Don't tell management.",
    standingMap: { NativeHollows: 10, Vastcart: -6 }
  },
  {
    id: 'qr_synergy_03',
    karenLine: "The Committee for Unnecessary Synergy has noted your recent attempts at efficiency. We consider this a hostile act.",
    metricRoast: [ "Wasted motion: insufficient.", "Bureaucratic bloat: dangerously low." ],
    standingMap: { CommitteeUnnecessarySynergy: -10, PredictiveCompliance: 8 }
  },
  {
    id: 'qr_predictive_02',
    karenLine: "Magistrate Ledger has fined us because your future performance is projected to be slightly below average. The fine is payable in advance.",
    metricRoast: [ "Future outlook: mediocre.", "Compliance trajectory: expensive." ],
    standingMap: { PredictiveCompliance: -6, CommitteeUnnecessarySynergy: -2 }
  },
  {
    id: 'qr_coastal_02',
    karenLine: "The Contrarian Baron suggests that your terrible accuracy is actually a brilliant critique of the concept of 'targets.'",
    metricRoast: [ "Accuracy: delightfully absent.", "Subversive value: noted." ],
    standingMap: { CoastalShadow: 6, Forgeharvest: -5 }
  },
  {
    id: 'qr_vastcart_03',
    karenLine: "Vastcart & Sons expects you to smile while you miss the putt. The consumer must never see the effort, only the seamless failure.",
    metricRoast: [ "Performance theater: lacking.", "Emotional labor: inadequate." ],
    standingMap: { Vastcart: -4, NativeHollows: 3 }
  },
  {
    id: 'qr_crow_03',
    karenLine: "The drones have recorded you muttering to yourself. This data has been sold to a targeted advertising firm specializing in despair.",
    metricRoast: [ "Internal monologue: monetized.", "Sanity metrics: trending downward." ],
    vulnerabilityBeat: "...I whisper to the spreadsheet sometimes. It never answers.",
    standingMap: { MechanicalCrow: 8, NativeHollows: -4 }
  },
  {
    id: 'qr_forgeharvest_03',
    karenLine: "Your recent divot was deemed 'non-compliant biomass' by Forgeharvest. Please refrain from altering the agricultural topology.",
    metricRoast: [ "Biomass disruption: flagged.", "Fairway integration: poor." ],
    standingMap: { Forgeharvest: -5, FarmableFractions: 4 }
  },
  {
    id: 'qr_algo_03',
    karenLine: "The Apothecary's AI has optimized your swing by removing the follow-through. It saves 0.4 seconds, though it looks horrific.",
    metricRoast: [ "Aesthetic grace: terminated.", "Algorithmic efficiency: maximized." ],
    standingMap: { AlgorithmicApprovals: 6, CursorSpectacles: -5 }
  },
  {
    id: 'qr_cursor_03',
    karenLine: "The Confraternity advises you to add 'AI-powered' to your golf bag. It won't change the clubs, but it will improve the optics.",
    metricRoast: [ "Buzzword density: tragically low.", "Hardware narrative: weak." ],
    standingMap: { CursorSpectacles: -5, PredictiveCompliance: 2 }
  },
  {
    id: 'qr_migratory_03',
    karenLine: "The Devotional asks why you are playing golf in a physical location. Have you considered golfing in the metaverse?",
    metricRoast: [ "Physicality: stubborn.", "Digital nomadism: failing." ],
    standingMap: { MigratoryFounders: -4, NativeHollows: 4 }
  },
  {
    id: 'qr_native_03',
    karenLine: "Goodwife Henrietta says your swing looks like someone trying to assemble IKEA furniture in the dark. It was not meant as a compliment.",
    metricRoast: [ "Kinetic coherence: shattered.", "Local respect: none." ],
    standingMap: { NativeHollows: -3, Vastcart: 2 }
  },
  {
    id: 'qr_synergy_04',
    karenLine: "Sir Wastrel is demanding a 40-page report on why your last shot was so remarkably mediocre. He wants it bound in leather.",
    metricRoast: [ "Mediocrity index: elevated.", "Leather budget: approved." ],
    vulnerabilityBeat: "...I spent three hours choosing the leather binding. It was the best part of my week.",
    standingMap: { CommitteeUnnecessarySynergy: 6, PredictiveCompliance: -4 }
  }
];

// Pick a quarterly template not shown in the last review
let _lastQuarterlyId = null;

function pickQuarterlyTemplate() {
  const pool = QUARTERLY_TEMPLATES.filter(t => t.id !== _lastQuarterlyId);
  const t = pool[Math.floor(Math.random() * pool.length)];
  _lastQuarterlyId = t.id;
  return t;
}

const CHARACTER_INTERACTION_MATRIX = Object.freeze({
  brotherIdleworth:    Object.freeze({ sirWastrel:true, greatPioneer:true, youngMasterReginald:false, brotherHustleworth:true, pivotAddict:true, web3RePivoter:false }),
  sirWastrel:          Object.freeze({ brotherIdleworth:true, greatPioneer:true, youngMasterReginald:true, brotherHustleworth:false, pivotAddict:true, web3RePivoter:true }),
  greatPioneer:        Object.freeze({ brotherIdleworth:true, sirWastrel:true, youngMasterReginald:true, brotherHustleworth:true, pivotAddict:false, web3RePivoter:false }),
  youngMasterReginald: Object.freeze({ brotherIdleworth:false, sirWastrel:true, greatPioneer:true, brotherHustleworth:true, pivotAddict:true, web3RePivoter:false }),
  brotherHustleworth:  Object.freeze({ brotherIdleworth:true, sirWastrel:false, greatPioneer:true, youngMasterReginald:true, pivotAddict:true, web3RePivoter:true }),
  pivotAddict:         Object.freeze({ brotherIdleworth:true, sirWastrel:true, greatPioneer:false, youngMasterReginald:true, brotherHustleworth:true, web3RePivoter:true }),
  web3RePivoter:       Object.freeze({ brotherIdleworth:false, sirWastrel:true, greatPioneer:false, youngMasterReginald:false, brotherHustleworth:true, pivotAddict:true })
});

const CHARACTER_CONVERSATIONS_BY_PAIR = Object.freeze({
  'brotherIdleworth__sirWastrel': {
    id: 'conv_wastrel_idleworth',
    archetypes: ['brotherIdleworth', 'sirWastrel'],
    lines: [
      { who: 'Brother Idleworth', line: "I am in stealth mode." },
      { who: 'Sir Wastrel', line: "And I in tax mode. Between us, a business almost occurs." },
      { who: 'Brother Idleworth', line: "That is uncomfortably accurate, Sir." }
    ]
  },
  'brotherIdleworth__greatPioneer': {
    id: 'conv_idleworth_pioneer',
    archetypes: ['brotherIdleworth', 'greatPioneer'],
    lines: [
      { who: 'The Pioneer', line: "Young man, thy company lacks grit, revenue, and a family office." },
      { who: 'Brother Idleworth', line: "We have a values deck and two candles. The office is implied." },
      { who: 'The Pioneer', line: "Excellent. Poverty cosplay with premium trim." }
    ]
  },
  'brotherIdleworth__brotherHustleworth': {
    id: 'conv_idleworth_hustleworth',
    archetypes: ['brotherIdleworth', 'brotherHustleworth'],
    lines: [
      { who: 'Brother Hustleworth', line: "I wake at four to monetize dawn itself." },
      { who: 'Brother Idleworth', line: "I wake at ten to protect the stealth from sunlight." },
      { who: 'Brother Hustleworth', line: "Two broken men. Two premium newsletters." }
    ]
  },
  'brotherIdleworth__pivotAddict': {
    id: 'conv_idleworth_pivot',
    archetypes: ['brotherIdleworth', 'pivotAddict'],
    lines: [
      { who: 'The Pivot Addict', line: "We pivoted before launch. Safer that way." },
      { who: 'Brother Idleworth', line: "We never launched at all. Safer still." },
      { who: 'The Pivot Addict', line: "At last: a founder who respects pure potential." }
    ]
  },
  'sirWastrel__greatPioneer': {
    id: 'conv_wastrel_pioneer',
    archetypes: ['sirWastrel', 'greatPioneer'],
    lines: [
      { who: 'The Pioneer', line: "A positive balance sheet builds character, Sir." },
      { who: 'Sir Wastrel', line: "A negative one builds legend." },
      { who: 'The Pioneer', line: "We are both allergic to humility, only in different tax brackets." }
    ]
  },
  'sirWastrel__youngMasterReginald': {
    id: 'conv_wastrel_reginald',
    archetypes: ['sirWastrel', 'youngMasterReginald'],
    lines: [
      { who: 'Young Master Reginald', line: "Uncle says our losses should feel intentional." },
      { who: 'Sir Wastrel', line: "Then thy uncle and I share a liturgy." },
      { who: 'Young Master Reginald', line: "Wonderful. I knew the pastries were strategic." }
    ]
  },
  'sirWastrel__pivotAddict': {
    id: 'conv_pivot_wastrel',
    archetypes: ['sirWastrel', 'pivotAddict'],
    lines: [
      { who: 'The Pivot Addict', line: "We have pivoted to a subscription-based loss-leader model." },
      { who: 'Sir Wastrel', line: "Finally: strategy shaped like an invoice and a cry for help." },
      { who: 'The Pivot Addict', line: "The board called it visionary. The staff called a lawyer." }
    ]
  },
  'sirWastrel__web3RePivoter': {
    id: 'conv_wastrel_web3',
    archetypes: ['sirWastrel', 'web3RePivoter'],
    lines: [
      { who: 'The Web3 Re-Pivoter', line: "We tokenized the debt and community-owned the downside." },
      { who: 'Sir Wastrel', line: "Ghastly ethics. Superb structure." },
      { who: 'The Web3 Re-Pivoter', line: "Thank you. We call it decentralized blame." }
    ]
  },
  'greatPioneer__youngMasterReginald': {
    id: 'conv_pioneer_reginald',
    archetypes: ['greatPioneer', 'youngMasterReginald'],
    lines: [
      { who: 'The Pioneer', line: "When I was thy age, I had already inherited a full sense of destiny." },
      { who: 'Young Master Reginald', line: "I have inherited a title and mild confusion. Is that adjacent?" },
      { who: 'The Pioneer', line: "Near enough for management." }
    ]
  },
  'greatPioneer__brotherHustleworth': {
    id: 'conv_pioneer_hustleworth',
    archetypes: ['greatPioneer', 'brotherHustleworth'],
    lines: [
      { who: 'Brother Hustleworth', line: "I built my empire one rent hike at a time." },
      { who: 'The Pioneer', line: "Charming. I outsourced mine in bulk." },
      { who: 'Brother Hustleworth', line: "So we agree: suffering is for downstream users." }
    ]
  },
  'youngMasterReginald__brotherHustleworth': {
    id: 'conv_reginald_hustleworth',
    archetypes: ['youngMasterReginald', 'brotherHustleworth'],
    lines: [
      { who: 'Brother Hustleworth', line: "My morning routine has fourteen steps and no mercy." },
      { who: 'Young Master Reginald', line: "Mine has matcha and a scheduled panic. We all optimize." },
      { who: 'Brother Hustleworth', line: "Nepotism with calendar discipline. Respect." }
    ]
  },
  'youngMasterReginald__pivotAddict': {
    id: 'conv_reginald_pivot',
    archetypes: ['youngMasterReginald', 'pivotAddict'],
    lines: [
      { who: 'Young Master Reginald', line: "Could we pivot to vibes? I already manage those." },
      { who: 'The Pivot Addict', line: "At last, a moat with no product burden." },
      { who: 'Young Master Reginald', line: "Splendid. I'll schedule a launch party for the concept of launch." }
    ]
  },
  'brotherHustleworth__pivotAddict': {
    id: 'conv_hustleworth_pivot',
    archetypes: ['brotherHustleworth', 'pivotAddict'],
    lines: [
      { who: 'Brother Hustleworth', line: "Consistency compounds wealth." },
      { who: 'The Pivot Addict', line: "Inconsistency compounds intrigue." },
      { who: 'Brother Hustleworth', line: "Between us sits a podcast nobody should hear." }
    ]
  },
  'brotherHustleworth__web3RePivoter': {
    id: 'conv_hustleworth_web3',
    archetypes: ['brotherHustleworth', 'web3RePivoter'],
    lines: [
      { who: 'Brother Hustleworth', line: "I sell courses, leverage, and spiritual dehydration." },
      { who: 'The Web3 Re-Pivoter', line: "I sell tokens, agents, and ornate insolvency." },
      { who: 'Brother Hustleworth', line: "Brother, we are different fonts on the same scam-adjacent banner." }
    ]
  },
  'pivotAddict__web3RePivoter': {
    id: 'conv_pivot_web3',
    archetypes: ['pivotAddict', 'web3RePivoter'],
    lines: [
      { who: 'The Pivot Addict', line: "We pivoted to AI because the drones stopped clapping for crypto." },
      { who: 'The Web3 Re-Pivoter', line: "We kept the crypto and renamed it infrastructure." },
      { who: 'The Pivot Addict', line: "Magnificent. Fraud, but with roadmapping." }
    ]
  }
});

const CHARACTER_CONVERSATIONS = Object.freeze(Object.values(CHARACTER_CONVERSATIONS_BY_PAIR));

function pickQuarterlyVoiceCalibrationLine() {
  // 15% chance of a character interaction (GP-1: Cross-Character Dialogue)
  if (Math.random() < 0.15) {
    const conv = CHARACTER_CONVERSATIONS[Math.floor(Math.random() * CHARACTER_CONVERSATIONS.length)];
    return conv.lines; // quarterly review draw expects either a string or an array of lines
  }

  const weightedPools = [
    { character: 'brotherIdleworth', situation: 'smalltalk' },
    { character: 'sirWastrel', situation: 'pitching' },
    { character: 'greatPioneer', situation: 'whenChallenged' },
    { character: 'youngMasterReginald', situation: 'smalltalk' },
    { character: 'brotherHustleworth', situation: 'vulnerability' },
    { character: 'pivotAddict', situation: 'reactionToPlayerSuccess' },
    { character: 'web3RePivoter', situation: 'smalltalk' }
  ];
  const picked = weightedPools[(st.quarter + st.totalHolesCleared) % weightedPools.length];
  return pickGatedDialogue(picked.character, picked.situation);
}

function triggerQuarterlyReview() {
  // Pick and cache the template for this review session
  const t = pickQuarterlyTemplate();
  st.currentReviewTemplate = t;
  st.currentReviewVoiceLine = pickQuarterlyVoiceCalibrationLine();

  // Apply standing changes from the template's standingMap immediately
  // so they persist even if the overlay is dismissed via reload.
  if (t && t.standingMap) {
    for (const [faction, delta] of Object.entries(t.standingMap)) {
      adjustStanding(faction, delta);
    }
  }

  // Apply a small reputation nudge based on current standing
  const grade = st.reputation > 80 ? 'exceptional' : st.reputation > 50 ? 'acceptable' : 'concerning';
  if (grade === 'exceptional')  adjustStanding('Vastcart', 3);
  if (grade === 'concerning')   adjustStanding('NativeHollows', 4); // locals notice when the corp struggles

  st.prevScreen = st.screen;
  st.screen = 'review';
  playClick();
}

// CS-2: onQuarterlyResolved — single named exit point.
function onQuarterlyResolved() {
  st.currentReviewTemplate = null;
  st.currentReviewVoiceLine = null;
  st.currentReviewDebtLine = null;
  st.screen = 'playing';

  // Same double-reset guard as onPitchResolved
  if (st.swingPhase === 'ready' && !st.ballFlying) {
    // ball already reset — do nothing
  } else {
    resetBall();
  }

  checkPivotCrisis();
  playClick();
  saveRun();
}

function drawReview() {
  rect(0, 0, W, H, 'rgba(20,10,10,0.98)');
  panel(80, 44, W - 160, H - 88, '📋 QUARTERLY PERFORMANCE REVIEW');

  // Guard: no template — safe exit
  if (!st.currentReviewTemplate) { onQuarterlyResolved(); return; }

  const t = st.currentReviewTemplate;

  // Karen byline
  txt('LADY SYNERGY KAREN, PERFORMANCE DIRECTOR', W / 2, 80, 5, COL.pink, false);

  const voiceCalibrationLine = st.currentReviewVoiceLine;
  const debtLine = st.currentReviewDebtLine;

  // Portrait Placement
  const portKaren = getPortrait('Lady Synergy Karen');
  if (portKaren.complete && portKaren.naturalWidth) {
    rect(W - 170, 55, 80, 80, 'rgba(0,0,0,0.5)', 4, COL.pink, 1);
    X.drawImage(portKaren, W - 165, 60, 70, 70);
  }

  // Karen's line — wrap to fit
  const karenLines = wrapLines(t.karenLine, 52).slice(0, 3);
  rect(100, 94, W - 200, 58 + (karenLines.length - 1) * 16, 'rgba(80,0,30,0.45)', 6, COL.pink, 1);
  karenLines.forEach((l, i) => txt(l, W / 2, 112 + i * 17, 6, COL.white, false));

  // Metric roasts
  const roastY = 168;
  t.metricRoast.slice(0, 3).forEach((r, i) => {
    rect(100, roastY + i * 28, W - 200, 22, 'rgba(0,0,0,0.3)', 4);
    txt(`• ${r}`, W / 2, roastY + 11 + i * 28, 5, COL.dim, false);
  });

  let infoY = roastY + t.metricRoast.slice(0, 3).length * 28 + 10;
  if (voiceCalibrationLine) {
    if (Array.isArray(voiceCalibrationLine)) {
      // GP-1: Character Interaction display with dynamic portrait switching
      voiceCalibrationLine.forEach((lineObj, i) => {
        const text = `${lineObj.who}: "${lineObj.line}"`;
        const speakPort = getPortrait(lineObj.who);
        const portX = (i % 2 === 0) ? 85 : W - 85;
        
        // Miniature speaker portrait
        if (speakPort.complete && speakPort.naturalWidth) {
          rect(portX - 25, infoY + i * 32, 50, 50, 'rgba(0,0,0,0.5)', 4, i % 2 === 0 ? COL.cyan : COL.gold, 1);
          X.drawImage(speakPort, portX - 22, infoY + i * 32 + 3, 44, 44);
        }

        const boxX = (i % 2 === 0) ? 140 : 100;
        const boxW = W - 240;
        const alignX = (i % 2 === 0) ? 145 : W - 145;

        rect(boxX, infoY + i * 32, boxW, 28, 'rgba(0,0,0,0.4)', 4, i % 2 === 0 ? COL.cyan : COL.gold, 1);
        txt(text, i % 2 === 0 ? boxX + 10 : boxX + boxW - 10, infoY + i * 32 + 14, 4.5, i % 2 === 0 ? '#9fe7ff' : '#d1f4ff', false, i % 2 === 0 ? 'left' : 'right');
      });
      infoY += voiceCalibrationLine.length * 36 + 10;
    } else {
      rect(100, infoY, W - 200, 24, 'rgba(10,30,50,0.35)', 4, COL.cyan, 1);
      txt(voiceCalibrationLine, W / 2, infoY + 12, 4.5, '#9fe7ff', false);
      infoY += 34;
    }
  }

  if (debtLine) {
    const debtLines = wrapLines(debtLine, 58).slice(0, 3);
    const debtH = 18 + debtLines.length * 12;
    rect(100, infoY, W - 200, debtH, 'rgba(60,35,0,0.35)', 4, COL.ora, 1);
    debtLines.forEach((l, i) => txt(l, W / 2, infoY + 10 + i * 12, 4.5, '#ffd7a1', false));
    infoY += debtH + 8;
  }

  // Vulnerability beat (italic-ish via colour)
  const vulnY = infoY + 4;
  if (t.vulnerabilityBeat) {
    txt(t.vulnerabilityBeat, W / 2, vulnY, 5, COL.cyan, false);
  }

  // Grade bar
  const grade = st.reputation > 80 ? 'EXCEPTIONAL' : st.reputation > 50 ? 'ACCEPTABLE' : 'CONCERNING';
  const gradeCol = grade === 'EXCEPTIONAL' ? COL.grn : grade === 'CONCERNING' ? COL.red : COL.yel;
  const statsY = t.vulnerabilityBeat ? vulnY + 22 : vulnY;

  rect(100, statsY, W - 200, 22, 'rgba(0,0,0,0.3)', 4);
  txt(`Q${st.quarter} GRADE: ${grade}`, W / 2, statsY + 11, 7, gradeCol, true);

  // Live stat strip
  const stripY = statsY + 32;
  const cols = [
    { l: 'REP',  v: `${Math.round(st.reputation)}%` },
    { l: 'HYPE', v: `${Math.round(st.hype)}%` },
    { l: 'COMP', v: `${Math.round(st.compliance)}%` },
    { l: 'CASH', v: `$${Math.floor(st.money / 1000)}k` },
  ];
  cols.forEach((c, i) => {
    const sx = 110 + i * 136;
    rect(sx, stripY, 120, 28, 'rgba(0,0,0,0.35)', 4, COL.dim, 1);
    txt(c.l, sx + 60, stripY + 8,  5, COL.cyan, false);
    txt(c.v, sx + 60, stripY + 20, 6, COL.yel,  false);
  });

  drawButton(W / 2 - 90, H - 72, 180, 36, 'CONTINUE SPRINT ▶', true, COL.gold, true);
  txt('ESC or ENTER to continue', W / 2, H - 26, 5, '#555', false);
}

function clickReview(mx, my) {
  // Hit the button or anywhere in the lower quarter of the screen
  if (my > H - 80) {
    onQuarterlyResolved();
  }
}
