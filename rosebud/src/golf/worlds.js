// SkyDisorder — The eight worlds and what opens them.

const FUNDING_THRESHOLDS = [0, 5000, 12000, 25000, 50000, 90000, 150000, 300000];

const WORLDS = [
  {
    id: 1,
    name: 'The Grease Trap',
    tag: 'Bootstrapped',
    fundingReq: 0,
    holes: 3,
    pars: [4, 3, 5],
    difficulty: 1.0,
    sky: ['#ff7a18', '#ffd36e'],
    ground: '#486b19',
    holeX: 610,
    holeY: 195,
    hazards: [
      { x: 410, y: 250, rx: 52, ry: 24, type: 'sand' },
      { x: 520, y: 190, rx: 58, ry: 26, type: 'water' },
    ],
    pregate: ['catch', 'pong'],
    chaos: ['pong'],
  },
  {
    id: 2,
    name: 'Fluorescent Purgatory',
    tag: 'Pre-Seed',
    fundingReq: 1,
    holes: 4,
    pars: [4, 5, 3, 4],
    difficulty: 1.2,
    sky: ['#4a90e2', '#9bd8ff'],
    ground: '#1b5e20',
    holeX: 650,
    holeY: 185,
    hazards: [
      { x: 370, y: 250, rx: 45, ry: 20, type: 'sand' },
      { x: 540, y: 225, rx: 60, ry: 28, type: 'water' },
    ],
    pregate: ['memory', 'pong'],
    chaos: ['pong', 'catch'],
  },
  {
    id: 3,
    name: 'Last Mile Limbo',
    tag: 'Seed',
    fundingReq: 2,
    holes: 4,
    pars: [5, 4, 3, 4],
    difficulty: 1.35,
    sky: ['#667eea', '#9cbafc'],
    ground: '#1f4334',
    holeX: 625,
    holeY: 200,
    hazards: [
      { x: 330, y: 210, rx: 54, ry: 22, type: 'water' },
      { x: 470, y: 285, rx: 46, ry: 20, type: 'sand' },
    ],
    pregate: ['flappy', 'memory'],
    chaos: ['pong', 'catch'],
  },
  {
    id: 4,
    name: 'The Rebrand Asylum',
    tag: 'Series A',
    fundingReq: 3,
    holes: 4,
    pars: [4, 4, 5, 3],
    difficulty: 1.6,
    sky: ['#f857a6', '#ffb7d5'],
    ground: '#29411d',
    holeX: 640,
    holeY: 190,
    hazards: [
      { x: 430, y: 210, rx: 58, ry: 24, type: 'water' },
      { x: 570, y: 275, rx: 42, ry: 18, type: 'sand' },
    ],
    pregate: ['twentyforty', 'tetris'],
    chaos: ['memory', 'flappy'],
  },
  {
    id: 5,
    name: 'Whiteboard Thunderdome',
    tag: 'Series B',
    fundingReq: 4,
    holes: 4,
    pars: [5, 4, 4, 3],
    difficulty: 1.9,
    sky: ['#141e30', '#243b55'],
    ground: '#23321d',
    holeX: 620,
    holeY: 180,
    hazards: [
      { x: 350, y: 250, rx: 48, ry: 20, type: 'sand' },
      { x: 520, y: 200, rx: 60, ry: 26, type: 'water' },
    ],
    pregate: ['twentyforty', 'breakout', 'ttt'],
    chaos: ['pong', 'flappy'],
  },
  {
    id: 6,
    name: 'The Algorithm Séance',
    tag: 'Series C',
    fundingReq: 5,
    holes: 5,
    pars: [4, 5, 4, 3, 4],
    difficulty: 2.1,
    sky: ['#66a6ff', '#89f7fe'],
    ground: '#164449',
    holeX: 660,
    holeY: 205,
    hazards: [
      { x: 310, y: 250, rx: 62, ry: 28, type: 'water' },
      { x: 490, y: 215, rx: 42, ry: 20, type: 'sand' },
      { x: 570, y: 285, rx: 45, ry: 18, type: 'sand' },
    ],
    pregate: ['breakout', 'memory', 'rps'],
    chaos: ['breakout', 'memory'],
  },
  {
    id: 7,
    name: 'Sand Hill Hunger Games',
    tag: 'Pre-IPO',
    fundingReq: 6,
    holes: 5,
    pars: [5, 4, 4, 3, 5],
    difficulty: 2.35,
    sky: ['#f7971e', '#ffd200'],
    ground: '#2f3a12',
    holeX: 650,
    holeY: 175,
    hazards: [
      { x: 390, y: 230, rx: 58, ry: 24, type: 'water' },
      { x: 540, y: 265, rx: 48, ry: 20, type: 'sand' },
    ],
    pregate: ['rps', 'tetris', 'ttt'],
    chaos: ['flappy', 'rps'],
  },
  {
    id: 8,
    name: 'The Golden Parachute Open',
    tag: 'IPO',
    fundingReq: 7,
    holes: 5,
    pars: [4, 5, 4, 4, 3],
    difficulty: 2.65,
    sky: ['#4b134f', '#c94b4b'],
    ground: '#1a2a1c',
    holeX: 680,
    holeY: 185,
    hazards: [
      { x: 320, y: 215, rx: 50, ry: 22, type: 'sand' },
      { x: 450, y: 250, rx: 60, ry: 26, type: 'water' },
      { x: 580, y: 230, rx: 45, ry: 18, type: 'sand' },
    ],
    pregate: ['rps', 'ttt', 'twentyforty'],
    chaos: ['rps', 'ttt'],
  }
];

const WORLD_REQUIREMENTS = {
  1: { rep: 0, hype: 0, compliance: 0, quarter: 1, note: 'Open to reckless founders.' },
  2: { rep: 45, hype: 35, compliance: 0, quarter: 1, note: 'Need modest corporate credibility.' },
  3: { rep: 52, hype: 40, compliance: 0, quarter: 2, note: 'Regional buzz required.' },
  4: { rep: 58, hype: 44, compliance: 45, quarter: 2, note: 'Marketing demands safe chaos.' },
  5: { rep: 62, hype: 55, compliance: 48, quarter: 3, note: 'Clout and performative rigor.' },
  6: { rep: 68, hype: 58, compliance: 55, quarter: 3, note: 'The suits want adults in the room.' },
  7: { rep: 74, hype: 68, compliance: 60, quarter: 4, note: 'VCs require polished delusion.' },
  8: { rep: 80, hype: 72, compliance: 68, quarter: 5, note: 'Governance must look real now.' },
};

function getWorld() {
  return WORLDS.find(w => w.id === st.currentWorld) || WORLDS[0];
}

function currentWorldProgress() {
  return st.worldProgress[st.currentWorld] || 0;
}

function meetsWorldRequirement(id) {
  const req = WORLD_REQUIREMENTS[id] || WORLD_REQUIREMENTS[1];
  return st.reputation >= req.rep && st.hype >= req.hype && st.compliance >= req.compliance && st.quarter >= req.quarter;
}

function canEnterWorld(id) {
  const world = WORLDS.find(w => w.id === id);
  if (!world) return false;
  if (st.funding < world.fundingReq) return false;
  if (!meetsWorldRequirement(id)) return false;
  if (id === 1) return true;
  const prev = WORLDS.find(w => w.id === id - 1);
  return (st.worldProgress[prev.id] || 0) >= prev.holes;
}

function enterWorld(id) {
  if (!canEnterWorld(id)) {
    const req = WORLD_REQUIREMENTS[id] || WORLD_REQUIREMENTS[1];
    addPopup('WORLD LOCKED', W / 2, 170, COL.red, 14);
    addPopup(`Need REP ${req.rep} • HYPE ${req.hype} • COMP ${req.compliance} • Q${req.quarter}`, W / 2, 196, COL.ora, 7);
    playFail();
    return;
  }
  if (!st.runActive) startNewRun(id);
  st.currentWorld = id;
  if (!st.worldsUnlocked.includes(id)) st.worldsUnlocked.push(id);
  st.holeInWorld = (st.worldProgress[id] || 0) + 1;
  st.screen = 'playing';
  st.oppFinished = false;
  resetBall();
  maybeShowTouchOnboarding();
  addPopup(`WORLD ${id}: ${getWorld().name.toUpperCase()}`, W / 2, 130, COL.gold, 12);
  logStory(`Entered ${getWorld().name}. ${WORLD_REQUIREMENTS[id]?.note || 'Another terrible strategic decision.'}`);
  playClick();
  saveMeta();
  saveRun();
}

function maybeUnlockWorld() {
  const world = getWorld();
  if ((st.worldProgress[st.currentWorld] || 0) >= world.holes) {
    if (st.currentWorld < WORLDS.length) {
      const next = st.currentWorld + 1;
      if (!st.worldsUnlocked.includes(next) && st.funding >= WORLDS[next - 1].fundingReq && meetsWorldRequirement(next)) {
        st.worldsUnlocked.push(next);
        addPopup(`🌍 World ${next} unlocked!`, W / 2, 120, COL.gold, 13);
        addPopup('Visit the world map to launch the next crisis.', W / 2, 144, COL.cyan, 9);
        logStory(`World ${next} opened after leadership successfully packaged chaos as expansion.`);
        playSuccess();
        saveMeta();
      }
    } else {
      st.wealth += Math.max(25000, st.score);
      meta.wealth = st.wealth;
      saveMeta();
      triggerIPO();
      return true;
    }
  }
  return false;
}
