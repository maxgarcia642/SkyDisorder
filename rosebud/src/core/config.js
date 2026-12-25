// SkyDisorder — Names of the screens, window places, colours and save keys.

const SCREEN = Object.freeze({
  BOOT:'boot', MAIN_MENU:'menu', WORLD_MAP:'worldmap',
  PLAYING:'playing', PREGATE:'pregate', CHAOS:'chaos',
  MINIGAME:'minigame', BOARDROOM:'boardroom',
  PAUSED:'paused', RESULTS:'results',
  GAMEOVER:'gameover', JOBFAIR:'jobfair', BENCH:'bench',
  TRAINING:'training', ARCADE:'arcade', WATCH:'watch',
  REPO:'repo', SHOP:'shop', SETTINGS:'settings',
  LEADERBOARD:'leaderboard', CREDITS:'credits', FOOTNOTES:'footnotes', IPO: 'ipo', EPILOGUE:'epilogue'
});

// Every cabinet has a screen of 310 × 210, shown one and a half times as large, and with LARGE TEXT half as large again.
const MINI_WINDOW = Object.freeze({ x: 142, y: 84, w: 310, h: 210, k: 1.5 });
const MINI_LARGE = Object.freeze({ x: 26, y: 32, w: 310, h: 210, k: 2.25 });
const MINI_WINDOW_SKINS = Object.freeze({
  default: Object.freeze({ shell:'#25152b', border:'#5a3060', fill:'#041610', glow:'rgba(120,255,180,0.06)', vignette:'rgba(0,0,0,0.18)', footer:'#3d2045', label:'#ffe066' }),
  pong: Object.freeze({ shell:'#10263d', border:'#4cc9f0', fill:'#07131f', glow:'rgba(76,201,240,0.12)', vignette:'rgba(0,10,20,0.22)', footer:'#16314d', label:'#bff4ff' }),
  breakout: Object.freeze({ shell:'#2a1a12', border:'#f59e0b', fill:'#16100a', glow:'rgba(245,158,11,0.12)', vignette:'rgba(25,10,0,0.22)', footer:'#3b2718', label:'#ffe29a' }),
  catch: Object.freeze({ shell:'#2d1b12', border:'#fb923c', fill:'#1c1109', glow:'rgba(251,146,60,0.12)', vignette:'rgba(30,12,0,0.22)', footer:'#422619', label:'#ffd0a8' }),
  flappy: Object.freeze({ shell:'#102c32', border:'#22d3ee', fill:'#07191c', glow:'rgba(34,211,238,0.14)', vignette:'rgba(0,18,24,0.18)', footer:'#173940', label:'#c8fbff' }),
  memory: Object.freeze({ shell:'#1e1735', border:'#8b5cf6', fill:'#100d1f', glow:'rgba(139,92,246,0.14)', vignette:'rgba(12,0,28,0.20)', footer:'#2a2146', label:'#ddd6fe' }),
  rps: Object.freeze({ shell:'#301423', border:'#f472b6', fill:'#180a12', glow:'rgba(244,114,182,0.14)', vignette:'rgba(28,0,16,0.20)', footer:'#421b2f', label:'#ffd1e8' }),
  tetris: Object.freeze({ shell:'#13201e', border:'#34d399', fill:'#091110', glow:'rgba(52,211,153,0.13)', vignette:'rgba(0,20,12,0.20)', footer:'#1d302d', label:'#c8ffeb' }),
  ttt: Object.freeze({ shell:'#1b2338', border:'#60a5fa', fill:'#0c1120', glow:'rgba(96,165,250,0.13)', vignette:'rgba(0,8,28,0.20)', footer:'#25304a', label:'#dbeafe' }),
  twentyforty: Object.freeze({ shell:'#2f2416', border:'#facc15', fill:'#171108', glow:'rgba(250,204,21,0.14)', vignette:'rgba(25,16,0,0.20)', footer:'#41321d', label:'#fff1ad' }),
  // GP-8 Variants
  tax_shelter_tetris: Object.freeze({ shell:'#2a1a12', border:'#f59e0b', fill:'#16100a', glow:'rgba(245,158,11,0.12)', vignette:'rgba(25,10,0,0.22)', footer:'#3b2718', label:'#ffe29a' }),
  stealth_mode: Object.freeze({ shell:'#1e1735', border:'#8b5cf6', fill:'#100d1f', glow:'rgba(139,92,246,0.14)', vignette:'rgba(12,0,28,0.20)', footer:'#2a2146', label:'#ddd6fe' }),
  pivot_roulette: Object.freeze({ shell:'#301423', border:'#f472b6', fill:'#180a12', glow:'rgba(244,114,182,0.14)', vignette:'rgba(28,0,16,0.20)', footer:'#421b2f', label:'#ffd1e8' })
});

// GP-8-EXT / POLISH
// GP-8 VARIANT FLOW (for maintainers): WORLD_MINIGAME_POOL (Worlds 4+) lists variant
// IDs → chooseGame() gates each at VARIANT_SPAWN_CHANCE, else degrades to the base game
// via MINIGAME_ALIAS → createMinigameInstance() builds the reskin via MINIGAME_VARIANTS_CONFIG
// → on resolve, pickFlavor() shows themed copy and applyVariantFactionReward() applies the
// unique faction consequence (idempotent per instance). This one constant controls frequency.
// How often a hole that COULD serve a GP-8 reskin (tax_shelter_tetris /
// stealth_mode / pivot_roulette) actually serves the variant instead of its
// plain base game. Single tunable knob — change this one number after playtest.
const VARIANT_SPAWN_CHANCE = 0.35; // 35% once variants are in the pool (Worlds 4+) — adjust after playtest
// Set of GP-8 variant IDs, gated by VARIANT_SPAWN_CHANCE in chooseGame().
const GP8_VARIANT_IDS = new Set(['tax_shelter_tetris', 'stealth_mode', 'pivot_roulette']);
// One-shot flag so the "you're in a reskin" announcement fires only the first
// time a variant genuinely spawns in a session.
let _variantAnnouncedOnce = false;


const WORLD_MINIGAME_POOL = {
  1: ['catch', 'pong'],
  2: ['memory', 'pong'],
  3: ['flappy', 'memory'],
  4: ['twentyforty', 'tetris', 'stealth_mode'],
  5: ['twentyforty', 'breakout', 'ttt'],
  6: ['breakout', 'tax_shelter_tetris'],
  7: ['rps', 'tetris', 'pivot_roulette'],
  8: ['rps', 'ttt', 'tax_shelter_tetris', 'pivot_roulette', 'stealth_mode']
};

function getWorldMinigamePool(worldId) {
  return WORLD_MINIGAME_POOL[worldId] || ['pong'];
}

const COL = {
  bg: '#0a0012',
  panel: '#0f1c16',
  panelHi: '#173124',
  fair: '#1b5e20',
  fairD: '#0d3010',
  sand: '#d4a856',
  water: '#2980b9',
  flag: '#e74c3c',
  yel: '#ffeb3b',
  cyan: '#4fc3f7',
  pink: '#ff6eb4',
  grn: '#4ade80',
  red: '#ff4444',
  pur: '#9b59b6',
  gold: '#ffd700',
  ora: '#ff9800',
  teal: '#14b8a6',
  white: '#ffffff',
  black: '#000000',
  dim: '#778089', pale: '#d9d2ea', mute: '#a99fc0', line: 'rgba(255,255,255,.16)', night: 'rgba(12,7,26,.94)'
};

// The run and the records have names of their own. The game before the real golf used the old ones: they are read once, at
// the first start, and never written, so whoever goes back to it finds everything as it was.
const SAVE_KEY = 'skydisorder_v6_run', META_KEY = 'skydisorder_v6_meta';
const OLD_SAVE_KEYS = ['skydisorder_v5_run', 'skydisorder_v4_run'], OLD_META_KEY = 'skydisorder_v4_meta';
