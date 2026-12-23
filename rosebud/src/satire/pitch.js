// SkyDisorder — The Pitch Gauntlet: investors with questions.

// ── END BUREAUCRACY OVERLAY ──────────────────────────────────────────────────
const PITCH_DECK = [
  { 
    title: "Uber for Artisanal Dirt", 
    proposer: "Brother Tillage",
    pitch: "We tokenize the soil. Each shovelful is a unique digital asset on the FarmChain.",
    outcomes: {
      invest: { text: "You funded the dirt. The soil is now 'smart.'", effect: s => { s.money -= 500; s.hype += 15; adjustStanding('FarmableFractions', 10); } },
      decline: { text: "You rejected the dirt. Tillage calls you an 'urbanite.'", effect: s => { adjustStanding('FarmableFractions', -5); } },
      roast: { text: "You called it 'muddy logic.' The crowd roars.", effect: s => { s.reputation += 10; s.hype += 5; adjustStanding('FarmableFractions', -15); adjustStanding('NativeHollows', 5); } }
    }
  },
  {
    title: "The Unmanned Lunchbox",
    proposer: "Lord Buzzwick",
    pitch: "Drones that hover over your head and drop snacks based on your heart rate.",
    outcomes: {
      invest: { text: "The drones are live. Watch your head.", effect: s => { s.money -= 800; s.hype += 20; adjustStanding('MechanicalCrow', 12); } },
      decline: { text: "Buzzwick's crows are watching you now. Closely.", effect: s => { adjustStanding('MechanicalCrow', -5); } },
      roast: { text: "You mocked the 'snack-surveillance' state. Heroic.", effect: s => { s.reputation += 15; adjustStanding('MechanicalCrow', -20); adjustStanding('NativeHollows', 10); } }
    }
  },
  {
    title: "Schedule C Consulting",
    proposer: "Sir Wastrel",
    pitch: "We help you turn your personal hobby into a corporate loss-leader.",
    outcomes: {
      invest: { text: "Your yacht is now a 'floating research lab.' Success!", effect: s => { s.money -= 1000; s.auditRisk += 30; adjustStanding('CommitteeUnnecessarySynergy', 15); } },
      decline: { text: "Sir Wastrel calls your lack of imagination 'quaint.'", effect: s => { adjustStanding('CommitteeUnnecessarySynergy', -5); } },
      roast: { text: "You called him a 'tax-evading alchemist.'", effect: s => { s.reputation += 12; adjustStanding('CommitteeUnnecessarySynergy', -25); adjustStanding('NativeHollows', 8); } }
    }
  },
  {
    title: "Vibe-Check Prior Auth",
    proposer: "The Bespoke Apothecary",
    pitch: "An AI that denies medical claims based on the patient's LinkedIn activity.",
    outcomes: {
      invest: { text: "Profit margins are soaring! Ethics? Never heard of her.", effect: s => { s.money += 1500; s.reputation -= 20; adjustStanding('AlgorithmicApprovals', 15); } },
      decline: { text: "The Apothecary notes your 'unhelpful empathy.'", effect: s => { adjustStanding('AlgorithmicApprovals', -10); } },
      roast: { text: "You called it 'algorithmic cruelty.' The locals cheer.", effect: s => { s.reputation += 20; adjustStanding('NativeHollows', 15); adjustStanding('AlgorithmicApprovals', -30); } }
    }
  },
  // ── GP-3: THIRTY-PLUS INVESTOR PITCH SCENARIOS ──────────────────────────────
  {
    id: 'pitch_farmtoken_01',
    pitchLine: "We tokenize the FRACTIONAL OWNERSHIP of soil moisture. It's like farmland, but you can never touch it and it might be a JPEG.",
    founderArchetype: 'web3RePivoter',
    branches: {
      invest:  { text: "Sir Reginald: 'Bold. Illiquid. I adore it.'", standingMap: { FarmableFractions: 10, NativeHollows: -6 } },
      decline: { text: "Sir Reginald: 'I decline, as one declines a damp handshake.'", standingMap: { CoastalShadow: 5 } },
      counter: { text: "Counter: 'Halve the valuation, double the buzzwords.'", standingMap: { CursorSpectacles: 4 } }
    }
  },
  {
    id: 'pitch_sleep_monetization_02',
    pitchLine: "An app that inserts micro-transactions into your REM cycle. Why dream for free when you could be earning?",
    founderArchetype: 'brotherHustleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'Finally, the subconscious is monetized!'", standingMap: { CursorSpectacles: 8, NativeHollows: -10 } },
      decline: { text: "Sir Reginald: 'I prefer my dreams unbranded.'", standingMap: { NativeHollows: 5, CursorSpectacles: -4 } },
      counter: { text: "Counter: 'We only charge for the nightmares.'", standingMap: { PredictiveCompliance: 5, CoastalShadow: 3 } }
    }
  },
  {
    id: 'pitch_synergistic_tea_03',
    pitchLine: "We are disrupting local tea rooms with an algorithmic pricing model based on the customer's perceived desperation.",
    founderArchetype: 'youngMasterReginald',
    branches: {
      invest:  { text: "Sir Reginald: 'Dynamic pricing for emotional states. Excellent.'", standingMap: { Vastcart: 8, NativeHollows: -15 } },
      decline: { text: "Sir Reginald: 'I wouldn't cross Goodwife Henrietta.'", standingMap: { NativeHollows: 8, Vastcart: -5 } },
      counter: { text: "Counter: 'Just buy the tea room and burn it.'", standingMap: { CoastalShadow: 6, NativeHollows: -20 } }
    }
  },
  {
    id: 'pitch_drone_umbrella_04',
    pitchLine: "A personal swarm of micro-drones that act as an umbrella, while simultaneously recording your metadata.",
    founderArchetype: 'greatPioneer',
    branches: {
      invest:  { text: "Sir Reginald: 'Dryness and surveillance. A perfect pair.'", standingMap: { MechanicalCrow: 10, PredictiveCompliance: -5 } },
      decline: { text: "Sir Reginald: 'I prefer to get wet without being watched.'", standingMap: { PredictiveCompliance: 4, MechanicalCrow: -6 } },
      counter: { text: "Counter: 'Make the drones play ads loudly.'", standingMap: { Vastcart: 6, NativeHollows: -8 } }
    }
  },
  {
    id: 'pitch_loss_as_service_05',
    pitchLine: "We offer Loss-as-a-Service. You pay us to fail spectacularly, offsetting your capital gains with bespoke incompetence.",
    founderArchetype: 'sirWastrel',
    branches: {
      invest:  { text: "Sir Reginald: 'A masterpiece of fiscal tragedy.'", standingMap: { CommitteeUnnecessarySynergy: 12, PredictiveCompliance: -10 } },
      decline: { text: "Sir Reginald: 'I prefer to lose money organically.'", standingMap: { PredictiveCompliance: 5, CommitteeUnnecessarySynergy: -5 } },
      counter: { text: "Counter: 'Can you fail even faster?'", standingMap: { CursorSpectacles: 5, CommitteeUnnecessarySynergy: 4 } }
    }
  },
  {
    id: 'pitch_stealth_pizza_06',
    pitchLine: "A pizza delivery startup that operates entirely in stealth mode. No one knows when the pizza will arrive, or if it is pizza.",
    founderArchetype: 'brotherIdleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'The ambiguity commands a premium.'", standingMap: { MigratoryFounders: 10, Forgeharvest: -8 } },
      decline: { text: "Sir Reginald: 'I require tangible pepperoni.'", standingMap: { Forgeharvest: 6, MigratoryFounders: -5 } },
      counter: { text: "Counter: 'Deliver empty boxes. Sell the anticipation.'", standingMap: { CoastalShadow: 8, NativeHollows: -6 } }
    }
  },
  {
    id: 'pitch_agile_funerals_07',
    pitchLine: "We are bringing the agile methodology to end-of-life care. Two-week sprints. Daily stand-ups with the bereaved.",
    founderArchetype: 'pivotAddict',
    branches: {
      invest:  { text: "Sir Reginald: 'Disrupting grief. Very high margin.'", standingMap: { AlgorithmicApprovals: 8, NativeHollows: -12 } },
      decline: { text: "Sir Reginald: 'Some things should remain waterfall.'", standingMap: { NativeHollows: 6, AlgorithmicApprovals: -4 } },
      counter: { text: "Counter: 'Pivot to an MVP funeral.'", standingMap: { CursorSpectacles: 5, CommitteeUnnecessarySynergy: -3 } }
    }
  },
  {
    id: 'pitch_compliance_roulette_08',
    pitchLine: "An app that randomly deletes one required compliance form per day. It adds excitement to the bureaucratic process.",
    founderArchetype: 'web3RePivoter',
    branches: {
      invest:  { text: "Sir Reginald: 'Chaos as a service. I'm in.'", standingMap: { CoastalShadow: 10, PredictiveCompliance: -15 } },
      decline: { text: "Sir Reginald: 'Magistrate Ledger would have my head.'", standingMap: { PredictiveCompliance: 8, CoastalShadow: -5 } },
      counter: { text: "Counter: 'Sell the deleted forms as NFTs.'", standingMap: { FarmableFractions: 6, PredictiveCompliance: -10 } }
    }
  },
  {
    id: 'pitch_fractional_caddies_09',
    pitchLine: "You don't hire a caddy. You lease 1/1000th of a caddy's advice, delivered via blockchain three holes too late.",
    founderArchetype: 'greatPioneer',
    branches: {
      invest:  { text: "Sir Reginald: 'Inefficient and expensive. Brilliant.'", standingMap: { FarmableFractions: 8, NativeHollows: -5 } },
      decline: { text: "Sir Reginald: 'I prefer my advice to be actionable.'", standingMap: { Vastcart: 5, FarmableFractions: -4 } },
      counter: { text: "Counter: 'Replace the caddy with a chatbot.'", standingMap: { AlgorithmicApprovals: 6, NativeHollows: -8 } }
    }
  },
  {
    id: 'pitch_synergy_drink_10',
    pitchLine: "A caffeinated beverage that tastes like a quarterly review. We call it 'Liquid Alignment.'",
    founderArchetype: 'youngMasterReginald',
    branches: {
      invest:  { text: "Sir Reginald: 'It tastes like anxiety. Mass produce it.'", standingMap: { Vastcart: 10, NativeHollows: -6 } },
      decline: { text: "Sir Reginald: 'I only drink things that spark joy.'", standingMap: { NativeHollows: 5, Vastcart: -5 } },
      counter: { text: "Counter: 'Make it mandatory for all employees.'", standingMap: { CommitteeUnnecessarySynergy: 6, PredictiveCompliance: 4 } }
    }
  },
  {
    id: 'pitch_algo_apologies_11',
    pitchLine: "An AI that generates deeply insincere apologies for corporate blunders, optimized for SEO.",
    founderArchetype: 'pivotAddict',
    branches: {
      invest:  { text: "Sir Reginald: 'Finally, scalable contrition.'", standingMap: { AlgorithmicApprovals: 10, PredictiveCompliance: -6 } },
      decline: { text: "Sir Reginald: 'I never apologize. It shows weakness.'", standingMap: { CoastalShadow: 6, AlgorithmicApprovals: -4 } },
      counter: { text: "Counter: 'Can it also shift blame to interns?'", standingMap: { CommitteeUnnecessarySynergy: 5, NativeHollows: -8 } }
    }
  },
  {
    id: 'pitch_drone_dog_walker_12',
    pitchLine: "Why walk your dog when a swarm of military-grade drones can drag it around the block?",
    founderArchetype: 'brotherHustleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'Efficient, terrifying, and loud. Yes.'", standingMap: { MechanicalCrow: 12, NativeHollows: -10 } },
      decline: { text: "Sir Reginald: 'The liability insurance would be astronomical.'", standingMap: { PredictiveCompliance: 8, MechanicalCrow: -5 } },
      counter: { text: "Counter: 'Have the drones walk the owners instead.'", standingMap: { CoastalShadow: 8, NativeHollows: -12 } }
    }
  },
  {
    id: 'pitch_stealth_logistics_13',
    pitchLine: "A supply chain company that refuses to disclose what it ships, how it ships it, or if it even exists.",
    founderArchetype: 'brotherIdleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'The ultimate dark pattern.'", standingMap: { MigratoryFounders: 10, Forgeharvest: -10 } },
      decline: { text: "Sir Reginald: 'I need to know where my caviar is.'", standingMap: { Forgeharvest: 8, MigratoryFounders: -6 } },
      counter: { text: "Counter: 'Charge a subscription just to guess.'", standingMap: { CursorSpectacles: 6, NativeHollows: -5 } }
    }
  },
  {
    id: 'pitch_artisanal_audits_14',
    pitchLine: "We hand-craft bespoke audits. Our accountants use fountain pens and write their findings in haiku.",
    founderArchetype: 'sirWastrel',
    branches: {
      invest:  { text: "Sir Reginald: 'A beautiful waste of time and money.'", standingMap: { CommitteeUnnecessarySynergy: 10, PredictiveCompliance: -12 } },
      decline: { text: "Sir Reginald: 'I prefer my audits cold and binary.'", standingMap: { PredictiveCompliance: 8, CommitteeUnnecessarySynergy: -6 } },
      counter: { text: "Counter: 'Make them write in Latin.'", standingMap: { CoastalShadow: 5, PredictiveCompliance: -8 } }
    }
  },
  {
    id: 'pitch_retail_therapy_vr_15',
    pitchLine: "A VR headset that simulates the experience of browsing a big-box store, complete with fluorescent lighting and existential dread.",
    founderArchetype: 'web3RePivoter',
    branches: {
      invest:  { text: "Sir Reginald: 'We can monetize the despair!'", standingMap: { Vastcart: 12, CursorSpectacles: 6 } },
      decline: { text: "Sir Reginald: 'I pay people to shop for me.'", standingMap: { NativeHollows: 4, Vastcart: -5 } },
      counter: { text: "Counter: 'Add a mandatory in-app purchase to leave.'", standingMap: { AlgorithmicApprovals: 8, NativeHollows: -10 } }
    }
  },
  {
    id: 'pitch_hollows_gentrification_16',
    pitchLine: "We are rebranding the Native Hollows as 'The Artisan Trough.' We plan to sell overpriced mason jars.",
    founderArchetype: 'youngMasterReginald',
    branches: {
      invest:  { text: "Sir Reginald: 'Gentrification as a service. Classic.'", standingMap: { Vastcart: 10, NativeHollows: -25 } },
      decline: { text: "Sir Reginald: 'Goodwife Henrietta would literally end me.'", standingMap: { NativeHollows: 12, Vastcart: -8 } },
      counter: { text: "Counter: 'Just buy the tea room and burn it.'", standingMap: { CoastalShadow: 8, NativeHollows: -30 } }
    }
  },
  {
    id: 'pitch_predictive_firing_17',
    pitchLine: "An algorithm that fires employees three weeks before they realize they want to quit. Huge savings on severance.",
    founderArchetype: 'pivotAddict',
    branches: {
      invest:  { text: "Sir Reginald: 'Proactive restructuring. I love it.'", standingMap: { AlgorithmicApprovals: 12, PredictiveCompliance: 6 } },
      decline: { text: "Sir Reginald: 'I enjoy seeing the fear in their eyes personally.'", standingMap: { CommitteeUnnecessarySynergy: 4, AlgorithmicApprovals: -5 } },
      counter: { text: "Counter: 'Can it also automate their tears?'", standingMap: { CoastalShadow: 6, NativeHollows: -10 } }
    }
  },
  {
    id: 'pitch_drone_golf_balls_18',
    pitchLine: "The golf balls are tiny drones. You don't swing, you just use an app to fly them into the hole.",
    founderArchetype: 'brotherHustleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'Finally, golf without the physical exertion.'", standingMap: { MechanicalCrow: 10, CursorSpectacles: 6 } },
      decline: { text: "Sir Reginald: 'It ruins the satisfying thwack.'", standingMap: { NativeHollows: 5, MechanicalCrow: -6 } },
      counter: { text: "Counter: 'Make the app cost $50 per flight.'", standingMap: { Vastcart: 8, MechanicalCrow: 4 } }
    }
  },
  {
    id: 'pitch_farm_to_table_data_19',
    pitchLine: "We harvest data from smart-tractors and sell it back to the farmers at a 400% markup.",
    founderArchetype: 'greatPioneer',
    branches: {
      invest:  { text: "Sir Reginald: 'The circle of exploitation is complete.'", standingMap: { FarmableFractions: 12, NativeHollows: -15 } },
      decline: { text: "Sir Reginald: 'I prefer to exploit tech workers, not farmers.'", standingMap: { NativeHollows: 6, FarmableFractions: -5 } },
      counter: { text: "Counter: 'Make them subscribe to their own soil.'", standingMap: { Vastcart: 8, FarmableFractions: 5 } }
    }
  },
  {
    id: 'pitch_stealth_charity_20',
    pitchLine: "A philanthropic fund that donates money, but refuses to say to whom, why, or if the money is real.",
    founderArchetype: 'brotherIdleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'The tax benefits without the PR hassle!'", standingMap: { MigratoryFounders: 10, CommitteeUnnecessarySynergy: 8 } },
      decline: { text: "Sir Reginald: 'I demand a plaque with my name on it.'", standingMap: { CoastalShadow: 4, MigratoryFounders: -6 } },
      counter: { text: "Counter: 'Just keep the money and say we donated it.'", standingMap: { PredictiveCompliance: -15, CoastalShadow: 10 } }
    }
  },
  {
    id: 'pitch_synergistic_silence_21',
    pitchLine: "We sell an enterprise software suite that literally just mutes everyone's microphone in every meeting. Permanently.",
    founderArchetype: 'sirWastrel',
    branches: {
      invest:  { text: "Sir Reginald: 'The greatest productivity hack of the decade.'", standingMap: { CommitteeUnnecessarySynergy: -10, NativeHollows: 15 } },
      decline: { text: "Sir Reginald: 'But how will I hear myself talk?'", standingMap: { CommitteeUnnecessarySynergy: 8, NativeHollows: -5 } },
      counter: { text: "Counter: 'Only the CEO's mic should work.'", standingMap: { CursorSpectacles: 8, PredictiveCompliance: 4 } }
    }
  },
  {
    id: 'pitch_metaverse_logistics_22',
    pitchLine: "We ship virtual goods between virtual warehouses using virtual trucks. It solves a supply chain crisis that doesn't exist.",
    founderArchetype: 'web3RePivoter',
    branches: {
      invest:  { text: "Sir Reginald: 'Solving imaginary problems is our core business.'", standingMap: { CursorSpectacles: 10, Forgeharvest: -10 } },
      decline: { text: "Sir Reginald: 'Forgeharvest would crush you.'", standingMap: { Forgeharvest: 8, CursorSpectacles: -6 } },
      counter: { text: "Counter: 'Make the virtual trucks run on real diesel.'", standingMap: { CoastalShadow: 6, Forgeharvest: 5 } }
    }
  },
  {
    id: 'pitch_algorithmic_tea_23',
    pitchLine: "An AI that tells you exactly how much you will hate your tea before you even drink it.",
    founderArchetype: 'pivotAddict',
    branches: {
      invest:  { text: "Sir Reginald: 'Pre-emptive disappointment. Very efficient.'", standingMap: { AlgorithmicApprovals: 8, NativeHollows: -8 } },
      decline: { text: "Sir Reginald: 'I will drink Goodwife Henrietta's tea and I will like it.'", standingMap: { NativeHollows: 10, AlgorithmicApprovals: -5 } },
      counter: { text: "Counter: 'Can it predict the ruin of my enemies?'", standingMap: { CoastalShadow: 8, AlgorithmicApprovals: 4 } }
    }
  },
  {
    id: 'pitch_compliance_as_service_24',
    pitchLine: "We will fill out your compliance forms with randomly generated corporate buzzwords. It works 60% of the time.",
    founderArchetype: 'youngMasterReginald',
    branches: {
      invest:  { text: "Sir Reginald: 'A gamble, but the savings are immense.'", standingMap: { CursorSpectacles: 8, PredictiveCompliance: -15 } },
      decline: { text: "Sir Reginald: 'Magistrate Ledger does not accept buzzwords.'", standingMap: { PredictiveCompliance: 10, CursorSpectacles: -6 } },
      counter: { text: "Counter: 'Make the buzzwords rhyme.'", standingMap: { CommitteeUnnecessarySynergy: 8, PredictiveCompliance: -10 } }
    }
  },
  {
    id: 'pitch_drone_board_members_25',
    pitchLine: "Replace your board of directors with a flock of aggressive drones. They vote by swooping.",
    founderArchetype: 'brotherHustleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'More decisive than the current board.'", standingMap: { MechanicalCrow: 12, PredictiveCompliance: -8 } },
      decline: { text: "Sir Reginald: 'I prefer my board members to wear suits.'", standingMap: { PredictiveCompliance: 6, MechanicalCrow: -5 } },
      counter: { text: "Counter: 'Arm the drones with proxy votes.'", standingMap: { CoastalShadow: 8, MechanicalCrow: 5 } }
    }
  },
  {
    id: 'pitch_fractional_sleep_26',
    pitchLine: "You don't sleep 8 hours. You sleep 800 micro-naps throughout the day, managed by a smart contract.",
    founderArchetype: 'greatPioneer',
    branches: {
      invest:  { text: "Sir Reginald: 'Maximum productivity! Zero REM sleep!'", standingMap: { FarmableFractions: 8, NativeHollows: -10 } },
      decline: { text: "Sir Reginald: 'I enjoy my uninterrupted slumber.'", standingMap: { NativeHollows: 6, FarmableFractions: -4 } },
      counter: { text: "Counter: 'Monetize the waking micro-seconds.'", standingMap: { Vastcart: 8, FarmableFractions: 4 } }
    }
  },
  {
    id: 'pitch_stealth_audits_27',
    pitchLine: "We audit your company, but we don't tell you the results. We just silently judge you.",
    founderArchetype: 'brotherIdleworth',
    branches: {
      invest:  { text: "Sir Reginald: 'The anxiety will drive performance.'", standingMap: { MigratoryFounders: 8, PredictiveCompliance: -12 } },
      decline: { text: "Sir Reginald: 'I pay for my panic attacks to be documented.'", standingMap: { PredictiveCompliance: 10, MigratoryFounders: -5 } },
      counter: { text: "Counter: 'Sell the judgment as a subscription.'", standingMap: { CursorSpectacles: 6, MigratoryFounders: 4 } }
    }
  },
  {
    id: 'pitch_loss_leader_golf_28',
    pitchLine: "A golf course where every hole is a par 12, ensuring maximum time wasted and minimum efficiency.",
    founderArchetype: 'sirWastrel',
    branches: {
      invest:  { text: "Sir Reginald: 'A cathedral of inefficiency.'", standingMap: { CommitteeUnnecessarySynergy: 12, Forgeharvest: -15 } },
      decline: { text: "Sir Reginald: 'I have tee times to keep.'", standingMap: { Forgeharvest: 8, CommitteeUnnecessarySynergy: -6 } },
      counter: { text: "Counter: 'Make the holes move dynamically.'", standingMap: { CoastalShadow: 6, CommitteeUnnecessarySynergy: 5 } }
    }
  },
  {
    id: 'pitch_metaverse_retail_29',
    pitchLine: "A digital big-box store where you can buy digital pallets of digital mayonnaise.",
    founderArchetype: 'web3RePivoter',
    branches: {
      invest:  { text: "Sir Reginald: 'The margins on digital mayo are staggering.'", standingMap: { Vastcart: 10, CursorSpectacles: 8 } },
      decline: { text: "Sir Reginald: 'Vastcart will crush you in the real world.'", standingMap: { Forgeharvest: 6, Vastcart: -4 } },
      counter: { text: "Counter: 'Make the mayonnaise NFTs.'", standingMap: { FarmableFractions: 8, Vastcart: 5 } }
    }
  },
  {
    id: 'pitch_algorithmic_synergy_30',
    pitchLine: "An AI that automatically schedules meetings to discuss the lack of synergy in previous automated meetings.",
    founderArchetype: 'pivotAddict',
    branches: {
      invest:  { text: "Sir Reginald: 'A perpetual motion machine of corporate waste.'", standingMap: { AlgorithmicApprovals: 10, CommitteeUnnecessarySynergy: 10 } },
      decline: { text: "Sir Reginald: 'I prefer human-led time wasting.'", standingMap: { CommitteeUnnecessarySynergy: 5, AlgorithmicApprovals: -5 } },
      counter: { text: "Counter: 'Can it also order the catering?'", standingMap: { Vastcart: 6, AlgorithmicApprovals: 4 } }
    }
  }
];

function triggerPitchGauntlet() {
  // Pick a pitch that wasn't the last one shown (simple anti-repeat)
  let pick;
  do { pick = PITCH_DECK[Math.floor(Math.random() * PITCH_DECK.length)]; }
  while (PITCH_DECK.length > 1 && pick === st.currentPitch);
  st.currentPitch = pick;
  st.prevScreen = st.screen;
  st.screen = 'pitch';
  playClick();
}

function drawPitch() {
  rect(0, 0, W, H, 'rgba(10,5,20,0.96)');
  panel(80, 60, W - 160, H - 120, '💡 INVESTOR PITCH GAUNTLET');
  const p = st.currentPitch;
  // Guard: no pitch loaded — return to playing safely
  if (!p) { onPitchResolved(null); return; }

  // Header
  const title = p.title || p.id.replace(/_/g, ' ');
  const proposer = p.proposer || (p.founderArchetype && ARCHETYPE_STATS[p.founderArchetype] ? ARCHETYPE_STATS[p.founderArchetype].name : 'A Founder');
  
  // Proposer Portrait
  const port = getPortrait(p.proposer || p.founderArchetype);
  if (port.complete && port.naturalWidth) {
    rect(90, 75, 60, 60, 'rgba(0,0,0,0.5)', 4, COL.gold, 1);
    X.drawImage(port, 95, 80, 50, 50);
  }

  txt(title.toUpperCase(), W / 2 + 30, 108, 13, COL.gold, true);
  txt(`Proposed by: ${proposer}`, W / 2 + 30, 130, 6, COL.cyan, false);

  // Pitch body — capped at 3 lines so it never overflows the box
  const pitchText = p.pitch || p.pitchLine || "";
  const pitchLines = wrapLines(pitchText, 42).slice(0, 3);
  rect(90, 148, W - 180, 76, 'rgba(0,0,0,0.4)', 8, COL.dim, 1);
  pitchLines.forEach((l, i) => txt(l, W / 2, 168 + i * 22, 8, COL.white, false));

  txt('CHOOSE THY RESPONSE:', W / 2, 242, 6, '#888', false);

  // Action buttons
  const bW = 168, bH = 40, gap = 18;
  const startX = (W - (bW * 3 + gap * 2)) / 2;
  
  // GP-3 uses 'branches' with 'invest', 'decline', 'counter' instead of 'outcomes' with 'roast'
  const branches = p.branches || p.outcomes;
  const roastKey = branches.counter ? 'counter' : 'roast';

  drawButton(startX,              258, bW, bH, '💰 INVEST',  true, COL.grn);
  drawButton(startX + bW + gap,   258, bW, bH, '🚫 DECLINE', true, COL.ora);
  drawButton(startX + (bW+gap)*2, 258, bW, bH, branches.counter ? '🔥 COUNTER' : '🔥 ROAST',   true, COL.red);

  // Outcome previews
  const previewY = 312;
  const bLabels = [branches.invest, branches.decline, branches[roastKey]];
  bLabels.forEach((o, i) => {
    if (!o) return;
    const lines = wrapLines(o.text, 22).slice(0, 2);
    lines.forEach((l, j) =>
      txt(l, startX + bW / 2 + i * (bW + gap), previewY + j * 16, 5, COL.dim, false)
    );
  });

  // Escape hint
  txt('ESC to defer until next qualifying hole', W / 2, H - 76, 5, '#555', false);
}

// CS-1: onPitchResolved — the single named exit point for the pitch overlay.
// decision: 'invest' | 'decline' | 'roast' | null (null = deferred / no pitch loaded)
// CS-5 (applyPitchOutcome) hooks into this function for standing changes.
function onPitchResolved(decision) {
  const p = st.currentPitch;

  if (p && decision) {
    if (decision === 'decline') st.consecutiveDeclines = (st.consecutiveDeclines || 0) + 1;
    else st.consecutiveDeclines = 0;

    const branches = p.branches || p.outcomes;
    const actualDecision = (decision === 'roast' && branches.counter) ? 'counter' : decision;
    const outcome = branches[actualDecision];
    
    if (outcome) {
      if (outcome.effect) outcome.effect(st); // legacy
      if (outcome.standingMap) { // GP-3 format
        for (const [faction, delta] of Object.entries(outcome.standingMap)) {
          adjustStanding(faction, delta);
        }
      }
      addPopup(outcome.text, W / 2, H / 2 - 50, COL.gold, 11, 3.5);
      const logTitle = p.title || p.id;
      logStory(`[Pitch] ${logTitle} → ${actualDecision.toUpperCase()}: ${outcome.text}`);
      playSuccess();
    }
  }

  // Clean up overlay state
  st.currentPitch = null;
  st.screen = 'playing';

  // Only reset the ball if it hasn't already been reset (guard against double-reset)
  if (st.swingPhase === 'ready' && !st.ballFlying) {
    // Ball was already reset by finishHole's early-return path; do nothing
  } else {
    resetBall();
  }

  checkPivotCrisis(); // pivot crisis check after standing changes
  saveRun();
}

function clickPitch(mx, my) {
  if (!st.currentPitch) { onPitchResolved(null); return; }

  const bW = 168, bH = 40, gap = 18;
  const startX = (W - (bW * 3 + gap * 2)) / 2;

  if (my > 258 && my < 258 + bH) {
    if      (mx > startX               && mx < startX + bW)               onPitchResolved('invest');
    else if (mx > startX + bW + gap    && mx < startX + bW * 2 + gap)     onPitchResolved('decline');
    else if (mx > startX + (bW+gap)*2  && mx < startX + bW * 3 + gap * 2) onPitchResolved('roast');
  }
}
