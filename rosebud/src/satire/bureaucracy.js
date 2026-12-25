// SkyDisorder — Forms that must be answered.

const BUREAUCRACY_EVENTS = [
  { name: 'Committee for Unnecessary Synergy', desc: 'A meeting about having more meetings.', effect: s => { s.hype += 5; s.compliance += 5; s.burnRate += 20; }, flavor: 'We need to align on the alignment.' },
  { name: 'Mandatory Fun Friday', desc: 'Enforced social interaction.', effect: s => { s.reputation -= 5; s.compliance += 10; }, flavor: 'The pizza is lukewarm and the morale is lower.' },
  { name: 'The Audit of Perpetual Paperwork', desc: 'Someone found a receipt for a $400 toaster.', effect: s => { s.money -= 200; s.auditRisk -= 10; }, flavor: 'Is this toaster mission-critical? Magistrate Ledger asks.' },
  { name: 'Pivot to AI (Again)', desc: 'The board heard a podcast.', effect: s => { s.hype += 15; s.burnRate += 50; s.compliance -= 5; }, flavor: 'Just add "Intelligence" to the name. Any intelligence will do.' },
  { name: 'Open-Office Reorg', desc: 'Nobody has a desk anymore.', effect: s => { s.reputation -= 10; s.hype += 5; }, flavor: 'It promotes "spontaneous collaboration" and "lower rent costs."' },
  { name: 'Stealth Mode Activated', desc: 'Wait, what are we building?', effect: s => { s.hype += 10; s.compliance -= 15; }, flavor: 'If we don\'t know, the competitors certainly won\'t.' },
  { name: 'The Wellness Retreat Hole', desc: 'Five hours of yoga in a bunker.', effect: s => { s.reputation += 10; s.money -= 500; }, flavor: 'Namaste, stakeholders.' },
  { name: 'Leaked Chat Logs', desc: 'The truth about the breakroom fridge.', effect: s => { s.reputation -= 15; s.hype -= 10; s.auditRisk += 20; }, flavor: '"Who stole the organic kale?" becomes a city-wide scandal.' },
  { name: 'The Ceremonial Spoon Polishing', desc: 'A tradition of the Most Serene Company.', effect: s => { s.compliance += 20; adjustStanding('Vastcart', 5); }, flavor: 'Shiny spoons represent shiny profits.' },
  { name: 'Unsolicited Advice from a Billionaire', desc: 'He says you should wake up at 3 AM.', effect: s => { s.hype += 5; s.reputation -= 5; }, flavor: '"I attribute my success to drinking lake water," he claims.' },
  { name: 'Ghosting the Landlord', desc: 'Operational efficiency at its finest.', effect: s => { s.money += 400; s.reputation -= 10; s.auditRisk += 15; }, flavor: '"We\'re not late, we\'re just in a stealth payment phase."' },
  { name: 'The Synergy Smoothie Incident', desc: 'The kale was fermented. Unintentionally.', effect: s => { s.reputation -= 5; s.compliance -= 5; }, flavor: 'The Board is calling it a "biological pivot."' },
  { name: 'AI Hallucination Pitch', desc: 'The model suggested we sell "digital dirt."', effect: s => { s.hype += 12; s.compliance -= 8; }, flavor: '"It\'s not a bug, it\'s a generative feature," says Brother Hustleworth.' },
  { name: 'Corporate Jargon Overload', desc: 'The "deliverables" are "actionable."', effect: s => { s.compliance += 15; s.reputation -= 8; }, flavor: 'Magistrate Ledger is pleased with the high syllable count.' },
  { name: 'The Professional Influencer Visit', desc: 'He wants to film a "Day in the Life."', effect: s => { s.hype += 8; s.reputation -= 12; }, flavor: '"Focus on the espresso machine, not the balance sheet."' },
  { name: 'Supply Chain "Optimization"', desc: 'The trucks are now bicycles.', effect: s => { s.burnRate -= 50; s.reputation -= 15; adjustStanding('Forgeharvest', -5); }, flavor: 'Vastcart & Sons are confused. Goodwife Henrietta is amused.' },
  { name: 'The Stealth-Wealth Gala', desc: 'Dressing like you\'re poor is expensive.', effect: s => { s.money -= 600; s.hype += 20; adjustStanding('MigratoryFounders', 8); }, flavor: 'Brother Idleworth wore a t-shirt that cost more than your car.' },
  { name: 'Magistrate Ledger\'s Disappointment', desc: 'He found a comma splice in the securities filing.', effect: s => { s.compliance -= 10; s.auditRisk += 15; adjustStanding('PredictiveCompliance', -5); }, flavor: 'The Department of Perpetual Paperwork never forgets.' },
  { name: 'The Great Coffee Shortage', desc: 'The beans were seized for an audit.', effect: s => { s.reputation -= 20; s.compliance -= 10; adjustStanding('CommitteeUnnecessarySynergy', -5); }, flavor: 'Productivity didn\'t drop, it just became very aggressive.' },
  { name: 'An Elaborate Loss', desc: 'Sir Wastrel is impressed.', effect: s => { s.money -= 800; adjustStanding('CommitteeUnnecessarySynergy', 10); }, flavor: '"This is art," Sir Wastrel whispers, looking at the Q3 deficit.' },
  
  // ── GP-2: NEW CHOICE-BASED BUREAUCRACY EVENTS ──────────────────────────────
  {
    id: 'bureau_synergy_audit_01',
    org: 'Committee for Unnecessary Synergy',
    prompt: "The Committee requires you to justify, in triplicate and iambic pentameter, why your last shot was 'a touch ambitious.' A ceremonial spoon hangs in the balance.",
    choices: [
      { label: "Comply, in verse.", standingMap: { CommitteeUnnecessarySynergy: +6, NativeHollows: -2 } },
      { label: "Demand the form to request the form.", standingMap: { PredictiveCompliance: +8, CommitteeUnnecessarySynergy: -3 } },
      { label: "Quietly weep, then comply.", standingMap: { NativeHollows: +3 } }
    ]
  },
  {
    id: 'bureau_drone_path_02',
    org: 'Lord Buzzwick\'s Mechanical Crow Syndicate',
    prompt: "A flock of mechanical crows has established a permanent nesting pattern directly over the 14th hole. They are recording your heart rate.",
    choices: [
      { label: "Monetize the biological data.", standingMap: { MechanicalCrow: +8, CursorSpectacles: +4, NativeHollows: -5 } },
      { label: "Install anti-drone netting.", standingMap: { NativeHollows: +6, MechanicalCrow: -8, PredictiveCompliance: -2 } },
      { label: "Charge the crows rent.", standingMap: { Vastcart: +5, MechanicalCrow: -4 } }
    ]
  },
  {
    id: 'bureau_retail_margin_03',
    org: 'The Most Serene Company of Vastcart & Sons',
    prompt: "The Home Office hath decreed that all future swings must maintain a minimum 14% margin of error to remain shelf-stable. Compliance is mandatory.",
    choices: [
      { label: "Sacrifice distance for compliance.", standingMap: { Vastcart: +10, CursorSpectacles: -5 } },
      { label: "Argue that golf is an artisanal craft.", standingMap: { FarmableFractions: +6, Vastcart: -10 } },
      { label: "Agree, then ignore the memo.", standingMap: { MigratoryFounders: +5, PredictiveCompliance: -6 } }
    ]
  },
  {
    id: 'bureau_algo_denial_04',
    org: 'The Bespoke Apothecary of Algorithmic Approvals',
    prompt: "Your request for 'a better lie in the rough' has been algorithmically denied on the grounds that your suffering builds character.",
    choices: [
      { label: "Accept the denial graciously.", standingMap: { AlgorithmicApprovals: +8, NativeHollows: -4 } },
      { label: "File an appeal using generative AI.", standingMap: { CursorSpectacles: +6, AlgorithmicApprovals: -5 } },
      { label: "Bribe the algorithm with raw data.", standingMap: { MechanicalCrow: +5, PredictiveCompliance: -4 } }
    ]
  },
  {
    id: 'bureau_contrarian_thesis_05',
    org: 'Coastal Shadow Holdings',
    prompt: "The Contrarian Baron hath published a thesis claiming that hitting the ball into the water is actually a masterclass in liquidity.",
    choices: [
      { label: "Publicly endorse the thesis.", standingMap: { CoastalShadow: +8, PredictiveCompliance: -5 } },
      { label: "Point out the ball is literally sinking.", standingMap: { NativeHollows: +6, CoastalShadow: -10 } },
      { label: "Tokenize the sunken ball.", standingMap: { FarmableFractions: +7, CoastalShadow: -3 } }
    ]
  },
  {
    id: 'bureau_stealth_relocation_06',
    org: 'The Migratory Founders\' Confraternity',
    prompt: "The Devotional hath announced a spiritual relocation to the Tax-Free Plains. They require a statement of solidarity regarding the lack of state income tax.",
    choices: [
      { label: "Sign the statement with a heavy sigh.", standingMap: { MigratoryFounders: +8, NativeHollows: -6 } },
      { label: "Point out they still live in their parents' guest house.", standingMap: { NativeHollows: +8, MigratoryFounders: -12 } },
      { label: "Pitch them a B2B SaaS for moving boxes.", standingMap: { CursorSpectacles: +5, MigratoryFounders: -2 } }
    ]
  },
  {
    id: 'bureau_logistics_squeeze_07',
    org: 'The Noble Order of Forgeharvest Provisions',
    prompt: "Throughput is down 4%. Forgeharvest demands you swing faster, skip the practice swings, and wear a branded hairnet on the fairway.",
    choices: [
      { label: "Comply for the sake of the supply chain.", standingMap: { Forgeharvest: +10, NativeHollows: -5 } },
      { label: "Refuse the hairnet on aesthetic grounds.", standingMap: { CursorSpectacles: +5, Forgeharvest: -8 } },
      { label: "Submit a form detailing the aerodynamic drag of hairnets.", standingMap: { PredictiveCompliance: +6, Forgeharvest: -3 } }
    ]
  },
  {
    id: 'bureau_soil_audit_08',
    org: 'The Solemn Order of Farmable Fractions',
    prompt: "Brother Tillage is auditing your divots. He claims each chunk of displaced earth represents an unregistered security.",
    choices: [
      { label: "Apologize and mint the divot as an NFT.", standingMap: { FarmableFractions: +8, PredictiveCompliance: -6 } },
      { label: "Replace the divot. Physically.", standingMap: { NativeHollows: +7, FarmableFractions: -8 } },
      { label: "Claim the divot is a tax write-off.", standingMap: { CommitteeUnnecessarySynergy: +6, FarmableFractions: -4 } }
    ]
  },
  {
    id: 'bureau_hype_cycle_09',
    org: 'The Lone Hooded Figure',
    prompt: "The Confraternity has declared that physical golf is dead. We are now pivoting to 'Spatial Computing Leisure Activities.' Update your profile page.",
    choices: [
      { label: "Update title to 'Spatial Leisure Architect'.", standingMap: { CursorSpectacles: +10, NativeHollows: -8 } },
      { label: "Ignore them and keep swinging.", standingMap: { NativeHollows: +6, CursorSpectacles: -10 } },
      { label: "Ask if they actually have a VR headset yet.", standingMap: { MigratoryFounders: +5, CursorSpectacles: -5 } }
    ]
  },
  {
    id: 'bureau_predictive_penalty_10',
    org: 'The Ordinanced Ministry of Predictive Compliance',
    prompt: "Magistrate Ledger notes that based on your trajectory, you are 88% likely to commit a dress code violation on the 18th hole. Pay the fine now.",
    choices: [
      { label: "Pay the pre-fine to clear the ledger.", standingMap: { PredictiveCompliance: +10, CommitteeUnnecessarySynergy: -4 } },
      { label: "Dispute the algorithmic certainty.", standingMap: { AlgorithmicApprovals: -8, PredictiveCompliance: -6 } },
      { label: "Change clothes immediately.", standingMap: { NativeHollows: +5, PredictiveCompliance: -2 } }
    ]
  },
  {
    id: 'bureau_tea_room_gossip_11',
    org: 'Goodwife Henrietta\'s Coalition',
    prompt: "Goodwife Henrietta casually mentions that Vastcart buyers were seen inspecting the local community center with tape measures.",
    choices: [
      { label: "Warn the community.", standingMap: { NativeHollows: +12, Vastcart: -15 } },
      { label: "Tip off the Vastcart buyers to a cheaper lot.", standingMap: { Vastcart: +10, NativeHollows: -12 } },
      { label: "Do nothing. Feign ignorance.", standingMap: { MigratoryFounders: +4, NativeHollows: -4 } }
    ]
  },
  {
    id: 'bureau_synergy_retreat_12',
    org: 'Committee for Unnecessary Synergy',
    prompt: "Sir Wastrel is hosting a mandatory 'Vulnerability and Taxation' retreat in a cave. Attendance is required for next quarter's spoon eligibility.",
    choices: [
      { label: "Attend and weep over a K-1 form.", standingMap: { CommitteeUnnecessarySynergy: +10, PredictiveCompliance: -5 } },
      { label: "Send an intern in your place.", standingMap: { Forgeharvest: +4, CommitteeUnnecessarySynergy: -8 } },
      { label: "Decline, citing actual work.", standingMap: { Vastcart: +6, CommitteeUnnecessarySynergy: -10 } }
    ]
  },
  {
    id: 'bureau_drone_delivery_13',
    org: 'Lord Buzzwick\'s Mechanical Crow Syndicate',
    prompt: "A drone attempts to deliver a lukewarm burrito to your caddy mid-backswing. It requires a digital signature.",
    choices: [
      { label: "Sign digitally while swinging.", standingMap: { CursorSpectacles: +5, MechanicalCrow: +5 } },
      { label: "Swat the drone with a 9-iron.", standingMap: { NativeHollows: +8, MechanicalCrow: -12 } },
      { label: "Report the safety violation.", standingMap: { PredictiveCompliance: +8, MechanicalCrow: -6 } }
    ]
  },
  {
    id: 'bureau_margin_call_14',
    org: 'The Most Serene Company of Vastcart & Sons',
    prompt: "The Home Office requests that you retroactively discount your last three birdies by 12% to align with holiday promotional pricing.",
    choices: [
      { label: "Accept the margin compression.", standingMap: { Vastcart: +12, CursorSpectacles: -6 } },
      { label: "Hold firm on your par value.", standingMap: { Forgeharvest: +5, Vastcart: -10 } },
      { label: "Complain to the local paper.", standingMap: { NativeHollows: +10, Vastcart: -15 } }
    ]
  },
  {
    id: 'bureau_prior_auth_15',
    org: 'The Bespoke Apothecary of Algorithmic Approvals',
    prompt: "Your request to use a golf cart has been flagged as 'not medically necessary.' You must walk, or submit 400 pages of biometric data.",
    choices: [
      { label: "Walk in silence.", standingMap: { NativeHollows: +5, AlgorithmicApprovals: +2 } },
      { label: "Submit the biometric data.", standingMap: { MechanicalCrow: +6, AlgorithmicApprovals: +8 } },
      { label: "Hire a lawyer.", standingMap: { PredictiveCompliance: +8, AlgorithmicApprovals: -10 } }
    ]
  },
  {
    id: 'bureau_contrarian_putt_16',
    org: 'Coastal Shadow Holdings',
    prompt: "The Baron argues that putting toward the hole is 'consensus thinking' and suggests aiming for the bunker to demonstrate alpha.",
    choices: [
      { label: "Aim for the bunker.", standingMap: { CoastalShadow: +12, NativeHollows: -8 } },
      { label: "Putt normally.", standingMap: { NativeHollows: +5, CoastalShadow: -10 } },
      { label: "Write a blog post about the bunker.", standingMap: { CursorSpectacles: +6, CoastalShadow: -2 } }
    ]
  },
  {
    id: 'bureau_fractional_caddy_17',
    org: 'The Solemn Order of Farmable Fractions',
    prompt: "Brother Tillage suggests tokenizing your caddy's advice. Every tip will be minted as a micro-asset on a bespoke ledger.",
    choices: [
      { label: "Mint the caddy.", standingMap: { FarmableFractions: +10, PredictiveCompliance: -6 } },
      { label: "Refuse this horrific commodification.", standingMap: { NativeHollows: +8, FarmableFractions: -10 } },
      { label: "Pivot to an AI caddy instead.", standingMap: { CursorSpectacles: +8, FarmableFractions: -4 } }
    ]
  },
  {
    id: 'bureau_stealth_launch_18',
    org: 'The Migratory Founders\' Confraternity',
    prompt: "The Devotional is finally launching their product. It is a PDF of a manifesto about living in stealth mode.",
    choices: [
      { label: "Invest $50k in the PDF.", standingMap: { MigratoryFounders: +12, Vastcart: -8 } },
      { label: "Call it a scam.", standingMap: { NativeHollows: +8, MigratoryFounders: -15 } },
      { label: "Harvest the loss.", standingMap: { CommitteeUnnecessarySynergy: +10, MigratoryFounders: -2 } }
    ]
  },
  {
    id: 'bureau_throughput_crisis_19',
    org: 'The Noble Order of Forgeharvest Provisions',
    prompt: "A logjam at the 9th hole is delaying the poultry trucks. You are ordered to play through the foursome ahead of you using physical force if necessary.",
    choices: [
      { label: "Drive the ball into the foursome.", standingMap: { Forgeharvest: +12, NativeHollows: -15 } },
      { label: "Wait patiently.", standingMap: { NativeHollows: +6, Forgeharvest: -12 } },
      { label: "File a noise complaint.", standingMap: { PredictiveCompliance: +8, Forgeharvest: -6 } }
    ]
  },
  {
    id: 'bureau_compliance_audit_20',
    org: 'The Ordinanced Ministry of Predictive Compliance',
    prompt: "Magistrate Ledger arrives with a clipboard. He notes your socks do not match the hex code of the corporate brand guidelines.",
    choices: [
      { label: "Submit to a fine.", standingMap: { PredictiveCompliance: +10, CursorSpectacles: -4 } },
      { label: "Claim the socks are 'disruptive'.", standingMap: { CursorSpectacles: +8, PredictiveCompliance: -12 } },
      { label: "Change socks on the fairway.", standingMap: { NativeHollows: -2, PredictiveCompliance: +4 } }
    ]
  },
  {
    id: 'bureau_local_zoning_21',
    org: 'Goodwife Henrietta\'s Coalition',
    prompt: "The town council is voting on rezoning the back nine into a fulfillment center. Henrietta asks you to speak at the hearing.",
    choices: [
      { label: "Speak against the fulfillment center.", standingMap: { NativeHollows: +15, Vastcart: -20, Forgeharvest: -10 } },
      { label: "Speak in favor of the fulfillment center.", standingMap: { Vastcart: +15, Forgeharvest: +10, NativeHollows: -25 } },
      { label: "Send a junior associate.", standingMap: { MigratoryFounders: +5, NativeHollows: -8 } }
    ]
  },
  {
    id: 'bureau_spoon_inventory_22',
    org: 'Committee for Unnecessary Synergy',
    prompt: "An emergency audit reveals the Committee is short by exactly one Ceremonial Spoon. They ask if you have seen it.",
    choices: [
      { label: "Return the spoon you stole.", standingMap: { CommitteeUnnecessarySynergy: +8, PredictiveCompliance: +4 } },
      { label: "Deny everything.", standingMap: { CoastalShadow: +5, CommitteeUnnecessarySynergy: -8 } },
      { label: "Blame the drone syndicate.", standingMap: { MechanicalCrow: -10, CommitteeUnnecessarySynergy: +4 } }
    ]
  },
  {
    id: 'bureau_drone_swarm_23',
    org: 'Lord Buzzwick\'s Mechanical Crow Syndicate',
    prompt: "The sky darkens. A swarm of drones spells out 'SYNERGY' in the clouds, blocking the sun and terrifying the local livestock.",
    choices: [
      { label: "Applaud the technological marvel.", standingMap: { MechanicalCrow: +10, NativeHollows: -8 } },
      { label: "Complain about the lack of sunlight.", standingMap: { NativeHollows: +6, MechanicalCrow: -6 } },
      { label: "Point out the kerning is off.", standingMap: { CursorSpectacles: +5, MechanicalCrow: -2 } }
    ]
  },
  {
    id: 'bureau_vendor_squeeze_24',
    org: 'The Most Serene Company of Vastcart & Sons',
    prompt: "Vastcart demands you switch to their proprietary brand of golf tees. They shatter instantly upon impact, but cost $0.01 less.",
    choices: [
      { label: "Use the brittle tees.", standingMap: { Vastcart: +12, NativeHollows: -4 } },
      { label: "Smuggle in good tees.", standingMap: { NativeHollows: +5, Vastcart: -12 } },
      { label: "Write a whitepaper on tee disruption.", standingMap: { CursorSpectacles: +6, Vastcart: -5 } }
    ]
  },
  {
    id: 'bureau_algorithmic_diagnosis_25',
    org: 'The Bespoke Apothecary of Algorithmic Approvals',
    prompt: "The AI has diagnosed you with 'Pre-Fatigue.' It prescribes a mandatory 2-hour webinar on resilience.",
    choices: [
      { label: "Watch the webinar.", standingMap: { AlgorithmicApprovals: +10, CommitteeUnnecessarySynergy: +5 } },
      { label: "Hack the AI to mark it complete.", standingMap: { CursorSpectacles: +8, AlgorithmicApprovals: -12 } },
      { label: "Refuse. Go play golf.", standingMap: { NativeHollows: +6, AlgorithmicApprovals: -8 } }
    ]
  },
  {
    id: 'bureau_contrarian_clothing_26',
    org: 'Coastal Shadow Holdings',
    prompt: "The Baron is wearing winter coats in July to prove he is immune to macroeconomic seasons. He insists you do the same.",
    choices: [
      { label: "Sweat in a parka.", standingMap: { CoastalShadow: +12, NativeHollows: -5 } },
      { label: "Wear a sensible polo.", standingMap: { NativeHollows: +6, CoastalShadow: -10 } },
      { label: "File a medical exemption.", standingMap: { AlgorithmicApprovals: +5, CoastalShadow: -6 } }
    ]
  },
  {
    id: 'bureau_fractional_water_27',
    org: 'The Solemn Order of Farmable Fractions',
    prompt: "Brother Tillage has tokenized the water hazard. If you hit the ball in, you owe a micro-royalty to 400 anonymous investors.",
    choices: [
      { label: "Pay the royalty.", standingMap: { FarmableFractions: +10, Vastcart: -4 } },
      { label: "Refuse to pay. It's a puddle.", standingMap: { NativeHollows: +8, FarmableFractions: -12 } },
      { label: "Report it as an unregistered exchange.", standingMap: { PredictiveCompliance: +12, FarmableFractions: -15 } }
    ]
  },
  {
    id: 'bureau_hype_house_28',
    org: 'The Lone Hooded Figure',
    prompt: "The Confraternity has rented a massive mansion to 'collab.' They want you to move your corporate headquarters to their living room.",
    choices: [
      { label: "Move into the hype house.", standingMap: { CursorSpectacles: +15, PredictiveCompliance: -10, NativeHollows: -8 } },
      { label: "Politely decline.", standingMap: { PredictiveCompliance: +5, CursorSpectacles: -10 } },
      { label: "Call the landlord.", standingMap: { NativeHollows: +10, CursorSpectacles: -15 } }
    ]
  },
  {
    id: 'bureau_stealth_vacation_29',
    org: 'The Migratory Founders\' Confraternity',
    prompt: "The Devotional is taking a 'stealth vacation' to the Western Sun-Coast lodges. They want to use your company credit card, calling it a 'strategic integration expense.'",
    choices: [
      { label: "Give them the card.", standingMap: { MigratoryFounders: +15, PredictiveCompliance: -15 } },
      { label: "Refuse the card.", standingMap: { PredictiveCompliance: +8, MigratoryFounders: -12 } },
      { label: "Log it as a tax loss.", standingMap: { CommitteeUnnecessarySynergy: +10, MigratoryFounders: +2 } }
    ]
  },
  {
    id: 'bureau_throughput_bonus_30',
    org: 'The Noble Order of Forgeharvest Provisions',
    prompt: "Forgeharvest offers a $5,000 bonus if you can finish the next three holes in under 90 seconds. Collateral damage is pre-approved.",
    choices: [
      { label: "Accept the bloody sprint.", standingMap: { Forgeharvest: +15, PredictiveCompliance: -10, NativeHollows: -10 } },
      { label: "Reject the unsafe conditions.", standingMap: { NativeHollows: +10, Forgeharvest: -15 } },
      { label: "Ask for it in writing.", standingMap: { PredictiveCompliance: +8, Forgeharvest: -5 } }
    ]
  }
];

