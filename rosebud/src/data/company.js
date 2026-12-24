// SkyDisorder — Funding rounds, strategies, milestones, caddies, sponsors, things to buy.

const FUNDING_ROUNDS = ['Bootstrapped', 'Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Pre-IPO', 'IPO'];

const STRATEGY_CARDS = [
  {
    id: 'ai_pivot',
    title: 'AI Pivot Week',
    icon: '🧠',
    desc: 'Rebrand the deck around frontier intelligence and several unverified demos.',
    effect: { hype: 16, reputation: 4, burnRate: 110, auditRisk: 8 }
  },
  {
    id: 'cost_cut',
    title: 'Operational Discipline',
    icon: '✂️',
    desc: 'Freeze snacks, freeze travel, and call it focus.',
    effect: { burnRate: -120, morale: -10, compliance: 6, reputation: -3 }
  },
  {
    id: 'quiet_layoff',
    title: 'Silent Reorg',
    icon: '🪓',
    desc: 'Rename layoffs to portfolio simplification and hope no one notices.',
    effect: { burnRate: -170, hype: -8, reputation: -10, auditRisk: 10 }
  },
  {
    id: 'community_push',
    title: 'Ozark Brand Tour',
    icon: '🎪',
    desc: 'Do founder selfies, community panels, and deeply sponsored optimism.',
    effect: { reputation: 12, hype: 7, compliance: -3 }
  },
  {
    id: 'enterprise_sprint',
    title: 'Enterprise Sprint',
    icon: '📈',
    desc: 'Promise three retailers custom dashboards by next Tuesday.',
    effect: { money: 850, hype: 9, auditRisk: 6, compliance: -4 }
  },
  {
    id: 'legal_cleanup',
    title: 'Legal Cleanup',
    icon: '⚖️',
    desc: 'Hire actual adults to review contracts and stop improvising governance.',
    effect: { money: -500, compliance: 14, auditRisk: -12, reputation: 5 }
  }
];

const MILESTONE_DEFS = [
  { id: 'hype_hero', label: 'Hype Hero', check: st => st.hype >= 80, reward: { score: 1800 }, text: 'Your brand aura is now measurable and unfortunately taxable.' },
  { id: 'clean_books', label: 'Clean Books', check: st => st.compliance >= 80 && st.auditRisk <= 20, reward: { money: 1200 }, text: 'For one shining quarter, the receipts actually matched the narrative.' },
  { id: 'retail_darling', label: 'Retail Darling', check: st => st.reputation >= 75, reward: { score: 1200, money: 600 }, text: 'Quillhaven finally stopped introducing you as a fun little experiment.' },
  { id: 'quarter_machine', label: 'Quarter Machine', check: st => st.quarter >= 5, reward: { score: 2400 }, text: 'You survived enough quarters to develop a strategic thousand-yard stare.' },
  { id: 'chaos_operator', label: 'Chaos Operator', check: st => st.totalHolesCleared >= 12 && st.auditRisk >= 45, reward: { money: 900 }, text: 'You proved explosive growth and operational confusion can, in fact, coexist.' },
];

const EPILOGUE_MILESTONES = [
  { id: 'ep_runway_emperor', label: 'Runway Emperor', desc: 'Reached 30+ runway without being repossessed.', check: s => s.runway >= 30 },
  { id: 'ep_spoon_cabinet', label: 'Spoon Cabinet', desc: 'Collected 5 or more Ceremonial Spoons.', check: s => (s.spoonState?.count || 0) >= 5 },
  { id: 'ep_quarterly_survivor', label: 'Quarterly Survivor', desc: 'Endured at least five quarters of managed panic.', check: s => s.quarter >= 5 },
  { id: 'ep_patron_operator', label: 'Patron Operator', desc: 'Won over two or more factions at patron standing.', check: s => Object.values(s.ledger || {}).filter(v => v >= 60).length >= 2 },
  { id: 'ep_feud_collector', label: 'Feud Collector', desc: 'Made three or more factions openly despise you.', check: s => Object.values(s.ledger || {}).filter(v => v <= COLLAPSE_THRESHOLD).length >= 3 },
  { id: 'ep_clean_exit', label: 'Clean Exit', desc: 'Kept audit risk under control through the closing bell.', check: s => s.auditRisk <= 20 },
  { id: 'ep_people_person', label: 'People Person, Somehow', desc: 'Finished with reputation at 70 or higher.', check: s => s.reputation >= 70 },
  { id: 'ep_hype_engine', label: 'Hype Engine', desc: 'Finished with hype at 70 or higher.', check: s => s.hype >= 70 },
  { id: 'ep_worldwalker', label: 'Worldwalker', desc: 'Reached World 8 and saw the full machine.', check: s => s.currentWorld >= 8 },
  { id: 'ep_architects_margin', label: 'The Architect\'s Margin', desc: 'Unlocked at least 12 Architect footnotes.', check: s => (s.footnoteState?.unlocked?.length || 0) >= 12 },
  { id: 'ep_leveraged_soul', label: 'Leveraged Soul', desc: 'Took venture debt and still made it to the epilogue.', check: s => !!s.everTookDebt },
  { id: 'ep_boardroom_golfer', label: 'Boardroom Golfer', desc: 'Cleared 18 or more holes in one doomed civic performance.', check: s => s.totalHolesCleared >= 18 },
];

const CADDIES = [
  {
    name: 'AI Intern',
    icon: '🤖',
    tips: [
      'My model says aim 3.4 degrees left. Confidence unjustifiably high.',
      'We should add blockchain to the backswing.',
      'Your grip lacks observability.',
      'I trained on golf. Possibly mini-golf.'
    ]
  },
  {
    name: 'Late Questions',
    icon: '❓',
    tips: [
      'Did you want me to mention the wind earlier?',
      'Quick thought on the last hole: too late now.',
      'Were you aiming for that hazard?',
      'I had feedback, then the swing happened.'
    ]
  },
  {
    name: 'Will Writing Ward',
    icon: '✍️',
    tips: [
      'Please update your beneficiaries before the next tee box.',
      'A miss like that complicates the estate.',
      'I have pre-drafted your graceful exit statement.',
      'You may wish to assign a successor putter.'
    ]
  },
  {
    name: 'Frontend Randy',
    icon: '⚛️',
    tips: [
      'This swing needs fewer side effects.',
      'Have you tried a custom hook for power timing?',
      'You are over-rendering the follow-through.',
      'The bunker is just unmanaged state.'
    ]
  },
  {
    name: 'Container Dave',
    icon: '🐳',
    tips: [
      'Works on my course.',
      'Containerize the tee shot.',
      'It\'s probably DNS. Even here.',
      'The fairway has config drift.'
    ]
  },
  {
    name: 'Agile Alice',
    icon: '📋',
    tips: [
      'Let\'s retrospective that shank after this sprint.',
      'Your swing is an epic. Break it down.',
      'The burndown chart for this hole is bleak.',
      'As a golfer, I want a birdie, so that the board calms down.'
    ]
  }
];

const DEFAULT_SPONSORS = [
  { name: 'Breaking Artificial Glass', icon: '🤖', desc: 'Series Z funding secured', rarity: 'legendary' },
  { name: 'Natural Disasters VC', icon: '🌪️', desc: 'Cap table crime scene', rarity: 'legendary' },
  { name: 'Money Printers Ltd', icon: '🖨️', desc: 'Long inflation, short runway', rarity: 'epic' },
  { name: 'Land Traitors Fund', icon: '🏴‍☠️', desc: 'Trade acres, trade dignity', rarity: 'epic' },
  { name: 'Garage Door Angels', icon: '🏠', desc: 'Literally in a garage', rarity: 'common' },
  { name: 'Uncle\'s IRAs', icon: '👴', desc: 'Family money, family drama', rarity: 'common' }
];

const DEFAULT_COMPETITORS = [
  { name: 'YAML Mountain', icon: '☸️', desc: '47 config files deep', threat: 25 },
  { name: 'Copycat Corp', icon: '🐱', desc: 'Your idea but funded', threat: 18 },
  { name: 'Blockchain Burrito', icon: '🌯', desc: 'Decentralized lunch', threat: 33 },
  { name: 'Overfunded Inc', icon: '🔥', desc: 'Burning cash since 2021', threat: 40 },
];

const POWERUPS = [
  { id: 'skip', name: 'Skip Token', icon: '⏭️', cost: 300, desc: 'The best possible warm-up, without playing it', owned: false },
  { id: 'life', name: 'Extra Life', icon: '❤️', cost: 700, desc: 'One more strike before the run ends', owned: false },
  { id: 'accuracy', name: 'Accuracy Boost', icon: '🎯', cost: 450, desc: 'A wider green zone on the next hole', owned: false },
  { id: 'coffee', name: 'Espresso Shot', icon: '☕', cost: 220, desc: '+$500 after the next hole', owned: false },
  { id: 'mulligan', name: 'Mulligan Memo', icon: '🔁', cost: 500, desc: 'Takes back the next ball in water or out of bounds', owned: false },
  { id: 'umbrella', name: 'Lobbyist Umbrella', icon: '🌂', cost: 350, desc: 'No wind on the next hole', owned: false },
  { id: 'prblast', name: 'PR Blast', icon: '📣', cost: 380, desc: 'Hype +10, at once', owned: false },
  { id: 'shredder', name: 'Shredder Hour', icon: '🗑️', cost: 600, desc: 'Audit risk −12, at once', owned: false },
];

const EQUIPMENT = [
  { id: 'putter', name: 'Golden Putter', icon: '🏌️', cost: 900, desc: 'A wider green zone when putting', owned: false, equipped: false },
  { id: 'driver', name: 'Rocket Driver', icon: '🚀', cost: 1200, desc: '+6% distance with every club', owned: false, equipped: false },
  { id: 'gloves', name: 'Zen Gloves', icon: '🧤', cost: 650, desc: 'A slower meter', owned: false, equipped: false },
  { id: 'cap', name: 'Lucky Cap', icon: '🧢', cost: 700, desc: 'More clips go viral: the score counts twice', owned: false, equipped: false },
  { id: 'shades', name: 'Founder Shades', icon: '🕶️', cost: 550, desc: 'Hype +2 after every hole', owned: false, equipped: false },
  { id: 'vest', name: 'Branded Vest', icon: '🦺', cost: 800, desc: 'Reputation +3 for par or better', owned: false, equipped: false },
  { id: 'watch', name: 'Status Watch', icon: '⌚', cost: 1100, desc: 'Every third hole costs no runway', owned: false, equipped: false },
  { id: 'shoes', name: 'Sprint Kicks', icon: '👟', cost: 400, desc: 'The team tires less and rests faster', owned: false, equipped: false },
];

const TRAINING_DRILLS = [
  { id: 'pong', name: 'Customer Pong', mini: 'pong', desc: 'Rally complaints back at the AI. Service is a contact sport.' },
  { id: 'catch', name: 'Nugget Catcher', mini: 'catch', desc: 'Catch falling work items before they hit prod.' },
  { id: 'breakout', name: 'KPI Breakout', mini: 'breakout', desc: 'Smash quarterly goals with a bouncing ball.' },
  { id: 'flappy', name: 'Drone Flappy', mini: 'flappy', desc: 'Navigate bureaucratic gaps at altitude.' },
  { id: 'memory', name: 'Password Memory', mini: 'memory', desc: 'Match pairs before IT resets them.' },
  { id: 'tetris', name: 'Org Chart Stacker', mini: 'tetris', desc: 'Stack departments. Clear lines. Survive reorg.' },
];
