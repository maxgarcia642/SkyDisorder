// SkyDisorder — Sound: one shared context, the effects and the court minstrel's tune.


// One context for everything. It wakes on the first press: ensureAudio() below is called by every click, tap and key.
// (A second context used to be opened here on the first press. Nothing ever played through it.)
const AC = (() => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Setup gain nodes for ducking and master volume
    const master = ctx.createGain();
    const sfx = ctx.createGain();
    sfx.connect(master);
    master.connect(ctx.destination);
    master.gain.value = 1.0;
    sfx.gain.value = 0.8;
    ctx._master = master;
    ctx._sfx = sfx;
    return ctx;
  } catch (err) {
    return null;
  }
})();

function duckSfx(targetVolume = 0.25, duration = 1.2) {
  if (!AC) return;
  const now = AC.currentTime;
  const sfx = AC._sfx;
  const current = sfx.gain.value;
  sfx.gain.cancelScheduledValues(now);
  sfx.gain.setValueAtTime(current, now);
  sfx.gain.linearRampToValueAtTime(targetVolume, now + 0.1);
  sfx.gain.setValueAtTime(targetVolume, now + duration - 0.2);
  sfx.gain.linearRampToValueAtTime(0.8, now + duration);
}

let soundOn = false;                                      // somebody has pressed something: from now on there is something to hear
function ensureAudio() {
  if (!AC) return;
  soundOn = true; if (AC.state === 'suspended') AC.resume().catch(() => {});
  startMusic(); // JUICE — music starts on first user gesture, idempotent
}

function beep(freq = 440, dur = 0.08, type = 'square', gainVal = 0.06) {
  if (!AC || !st.settings.sfx) return;
  const osc = AC.createOscillator();
  const gain = AC.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainVal, AC.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
  osc.connect(gain);
  gain.connect(AC._sfx || AC.destination);
  osc.start();
  osc.stop(AC.currentTime + dur);
}

function playClick() { beep(700, 0.03, 'square', 0.04); }

function playSuccess() { 
  duckSfx(0.15, 0.6); // Duck any other SFX slightly for the jingle
  beep(523, 0.07, 'triangle', 0.06); 
  setTimeout(() => beep(659, 0.07, 'triangle', 0.06), 70); 
  setTimeout(() => beep(784, 0.12, 'triangle', 0.06), 140); 
}

function playFail() { 
  duckSfx(0.15, 0.5);
  beep(180, 0.1, 'sawtooth', 0.06); 
  setTimeout(() => beep(130, 0.15, 'sawtooth', 0.05), 90); 
}

// JUICE — PROCEDURAL MUSIC ("The Quillhaven Court Minstrel")
// Buildless chiptune loop: no assets, pure WebAudio scheduling.
// A mock-medieval minor-key arpeggio over a droning bass — a town
// charter hummed by an elevator. Gated by st.settings.music.
// To swap in real music later: replace musicTick()'s scheduling
// with a looping AudioBufferSourceNode routed through MUSIC.gain.
const MUSIC = { timer: null, step: 0, nextTime: 0, gain: null };
const MUSIC_BASS = [110, 110, 87.31, 98];                                   // A2 A2 F2 G2 — solemn civic drone
const MUSIC_ARP  = [220, 261.63, 329.63, 261.63, 293.66, 220, 329.63, 392]; // A-minor noodle with delusions of grandeur

function musicNote(freq, when, dur, type, vol) {
  const osc = AC.createOscillator();
  const g = AC.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g);
  g.connect(MUSIC.gain);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

function musicTick() {
  if (!AC) return;
  if (!st.settings.music) { MUSIC.nextTime = AC.currentTime; return; } // stay in sync while muted
  if (MUSIC.nextTime < AC.currentTime - 0.05) MUSIC.nextTime = AC.currentTime + 0.02;   // the timer was late (a long task, a tab in the background): go on from now, not with every missed note at once
  const lookahead = 0.45;
  while (MUSIC.nextTime < AC.currentTime + lookahead) {
    const stepDur = 0.22; // ~136bpm eighths
    const s = MUSIC.step;
    if (s % 2 === 0) musicNote(MUSIC_BASS[Math.floor(s / 8) % MUSIC_BASS.length], MUSIC.nextTime, 0.34, 'triangle', 0.045);
    musicNote(MUSIC_ARP[s % MUSIC_ARP.length] * (s % 32 >= 16 ? 1.5 : 1), MUSIC.nextTime, 0.17, 'square', 0.02);
    if (s % 16 === 12) musicNote(MUSIC_ARP[(s + 3) % MUSIC_ARP.length] * 2, MUSIC.nextTime, 0.32, 'sine', 0.028);
    MUSIC.nextTime += stepDur;
    MUSIC.step++;
  }
}

function startMusic() {
  if (!AC || MUSIC.timer) return;
  if (!MUSIC.gain) {
    MUSIC.gain = AC.createGain();
    MUSIC.gain.gain.value = 0.9;
    MUSIC.gain.connect(AC._master || AC.destination);
  }
  MUSIC.nextTime = AC.currentTime + 0.1;
  MUSIC.timer = setInterval(musicTick, 120);
}

// A page that cannot be seen is silent: the game stands still there, and the tune went on without it.
let hushed = false;
/**
 * hidden: the page went out of sight; otherwise it is back. → what was done: 'hushed', 'woken' or ''
 * AC.state does not say whether to hush: a browser needs a moment to wake the sound and calls it 'suspended'
 * until then. A page that was gone again by that time played on out of sight.
 */
function hushAudio(hidden) {
  if (!AC || !AC.suspend || AC.state === 'closed') return '';
  const quietly = (p) => { if (p && p.catch) p.catch(() => {}); };
  if (hidden) { if (!soundOn) return ''; hushed = true; quietly(AC.suspend()); return 'hushed'; }
  if (!hushed) return ''; hushed = false; quietly(AC.resume()); MUSIC.nextTime = AC.currentTime + 0.1; return 'woken';
}
document.addEventListener('visibilitychange', () => hushAudio(document.hidden));
