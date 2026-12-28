/**
 * Nine simple players, one for each mini-game, to measure how hard EASY, NORMAL and HARD are, and to have whole games to look at. They know
 * nothing of a game but what it paints: they see it a little late, think as long as people do, and do not hit the middle of everything.
 */
import { dice } from './stage.mjs';
import { faint, openPage, reads } from './pages.mjs';

const near = (a, b, by = 0.6) => Math.abs(a - b) <= by, mid = (e) => e.x + e.w / 2, deep = (e) => e.y + e.h / 2;
const fills = (log, color) => log.filter(e => e.kind === 'fill' && e.color === color), words = (log) => log.filter(e => e.kind === 'text');
/** Is there a line of three for this side? Which field would finish one? */
const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], finish = (board, side) => board.findIndex((v, i) => !v && ROWS.some(row => row.includes(i) && row.every(n => n === i || board[n] === side)));
/** Slides one line of numbers to its start. → [the line, what was joined] */
const pushed = (line) => { const out = []; let sum = 0, met = false; for (const v of line.filter(Boolean)) { if (out.length && out.at(-1) === v && !met) { out[out.length - 1] = v * 2; sum += v * 2; met = true; } else { out.push(v); met = false; } } while (out.length < 4) out.push(0); return [out, sum]; };

/** every: seconds from one look to the next; late: how old the picture is that it acts on; games: how many it takes to tell the levels apart, and seconds: how long they are, if not as long as in the arcade. act(what it saw, hand, random number, a place for notes) */
const PLAYERS = {
  pong: { every: 0.1, late: 0.1, games: 40, act(log, hand, rnd, me) {
    const ball = fills(log, '#fff').find(e => near(e.w, 9)); if (!ball) { me.last = null; return; } const v = me.last ? mid(ball) - me.last[0] : 0, up = me.last ? deep(ball) - me.last[1] : 0; me.last = [mid(ball), deep(ball)];
    if (v < 0 && !me.coming) me.off = (rnd() + rnd() + rnd() - 1.5) * 48; me.coming = v < 0; hand.move(155, me.coming ? deep(ball) + up + me.off : 115);
  } },
  breakout: { every: 0.1, late: 0.1, games: 40, seconds: 16, act(log, hand, rnd, me) {
    const balls = fills(log, '#fff').filter(e => near(e.w, 8) && near(e.h, 8)); if (!balls.length) return; const ball = balls.reduce((a, b) => (b.y > a.y ? b : a)), down = me.y !== undefined && ball.y > me.y, over = me.x === undefined ? 0 : mid(ball) - me.x;
    if (down && !me.down) me.off = (rnd() + rnd() + rnd() - 1.5) * 58; me.down = down; me.y = ball.y; me.x = mid(ball); if (down) hand.move(clampTo(mid(ball) + over + me.off, 0, 310), 150);
  } },
  catch: { every: 0.2, late: 0.15, games: 24, act(log, hand, rnd, me) {
    const bad = fills(log, 'rgba(255,80,70,.28)').map(e => [mid(e), deep(e)]), good = [...words(log).filter(e => /\p{Extended_Pictographic}/u.test(e.text)), ...log.filter(e => e.kind === 'image' && near(e.h, 26, 12) && e.y < 160 && e.w < 40)].map(e => [mid(e), deep(e)]).filter(([x, y]) => y < 176 && !bad.some(b => near(b[0], x, 3) && near(b[1], y, 3)));
    const next = good.sort((a, b) => b[1] - a[1])[0]; let x = next ? next[0] + (rnd() - 0.5) * 22 : me.x ?? 155; const threat = bad.find(b => b[1] > 118 && b[1] < 182 && Math.abs(b[0] - x) < 44); if (threat && rnd() < 0.7) x = threat[0] + (threat[0] > 155 ? -58 : 58); hand.move(me.x = x, 150);
  } },
  flappy: { every: 0.033, late: 0.07, games: 16, act(log, hand, rnd, me) {
    const posts = fills(log, '#2f9e60').filter(e => near(e.w, 30) && e.x + e.w > 62).sort((a, b) => a.x - b.x), drone = log.find(e => e.kind === 'image' && near(mid(e), 74, 6)); if (!drone) return; const pair = posts[0] ? posts.filter(e => near(e.x, posts[0].x)).sort((a, b) => a.y - b.y) : [], way = pair.length > 1 ? (pair[0].y + pair[0].h + pair[1].y) / 2 + 16 : 121;
    const y = deep(drone), fall = me.y === undefined ? 0 : y - me.y; me.y = y; me.t = (me.t || 0) - 0.033; if (me.gate !== way) { me.gate = way; me.off = (rnd() + rnd() + rnd() - 1.5) * 34; } if (y + fall * 3 > way + me.off && me.t <= 0) { hand.key(' '); me.t = 0.16; }
  } },
  memory: { every: 0.1, late: 0, games: 24, act(log, hand, rnd, me) {
    const cards = log.filter(e => e.kind === 'stroke' && near(e.h, 80) && e.w < 90), at = cards.map(e => [mid(e), deep(e)]), face = at.map(([x, y]) => words(log).find(e => e.text !== '?' && Math.abs(mid(e) - x) < 30 && Math.abs(deep(e) - y) < 30)?.color); if (!me.known) Object.assign(me, { known: [], read: 0, wait: 0, gone: new Set() });
    if (!me.begun && face.filter(Boolean).length === face.length && face.length) { me.read += 0.1; const i = Math.floor(me.read / 0.42); if (i < face.length && rnd() < 0.18) me.known[i] = face[i]; return; } me.begun = true; const up = face.map((c, i) => (c && !me.gone.has(i) ? i : -1)).filter(i => i >= 0);
    for (const i of up) if (rnd() < 0.5) me.known[i] = face[i]; if ((me.wait -= 0.1) > 0) return; const free = face.map((_, i) => i).filter(i => !me.gone.has(i) && !up.includes(i)); if (up.length > 1) { if (face[up[0]] === face[up[1]]) up.forEach(i => me.gone.add(i)); return; }
    let pick = up.length ? free.find(i => me.known[i] === face[up[0]]) : free.find(i => me.known[i] && free.some(j => j !== i && me.known[j] === me.known[i])); if (pick === undefined) { const dark = free.filter(i => !me.known[i]); pick = (dark.length ? dark : free)[Math.floor(rnd() * (dark.length || free.length))]; } if (pick === undefined) return; hand.press(...at[pick]); me.wait = 1.1 + rnd();
  } },
  rps: { every: 1.3, late: 0, games: 240, act(log, hand, rnd) {
    const bars = log.filter(e => e.kind === 'fill' && near(e.x, 102) && near(e.h, 12) && /^#/.test(e.color)); if (bars.length !== 3) return; const most = bars.indexOf(bars.reduce((a, b) => (b.w > a.w ? b : a))); hand.key(String(1 + (rnd() < 0.65 ? (most + 1) % 3 : Math.floor(rnd() * 3))));
  } },
  tetris: { every: 1.9, late: 0, games: 40, act(log, hand, rnd) {
    const grid = Array.from({ length: 12 }, () => Array(8).fill(false)), piece = [], cell = (e) => [Math.floor((e.y - 26 + 1) / 15), Math.floor((e.x - 95 + 1) / 15)]; let mine = false;
    for (const e of log) { if (e.x < 94 || e.x > 215) continue; if (e.color === 'rgba(0,0,0,0)') { mine = true; continue; } if (!(e.kind === 'image' || e.kind === 'fill') || !near(e.w, 14) || !near(e.h, 14)) continue; const [r, c] = cell(e); if (mine) piece.push([r, c]); else if (grid[r]) grid[r][c] = true; mine = false; }
    if (piece.length !== 4) return; const tries = []; let shape = piece;
    for (let turns = 0; turns < 4; turns++) {
      const top = Math.min(...shape.map(p => p[0])), left = Math.min(...shape.map(p => p[1])), flat = shape.map(([r, c]) => [r - top, c - left]), wide = Math.max(...flat.map(p => p[1])) + 1;
      for (let x = 0; x + wide <= 8; x++) {
        let y = 0; const fits = (d) => flat.every(([r, c]) => r + d < 12 && !grid[r + d][c + x]); if (!fits(0)) continue; while (fits(y + 1)) y++; const g = grid.map(row => [...row]); for (const [r, c] of flat) g[r + y][c + x] = true;
        const full = g.filter(row => row.every(Boolean)).length; let holes = 0, high = 0; for (let c = 0; c < 8; c++) { let roof = false; for (let r = 0; r < 12; r++) if (g[r][c]) { if (!roof) high += (12 - r) ** 1.5; roof = true; } else if (roof) holes++; } tries.push({ turns, x: x + (wide - 1) / 2, worth: full * full * 30 - holes * 12 - high * 0.4 + rnd() * 16 });
      }
      shape = flat.map(([r, c]) => [c, -r]);
    }
    if (!tries.length) return; const best = tries.reduce((a, b) => (b.worth > a.worth ? b : a)); for (let i = 0; i < best.turns; i++) hand.key('ArrowUp'); hand.press(95 + (best.x + 0.5) * 15, 100);
  } },
  ttt: { every: 0.8, late: 0, games: 120, act(log, hand, rnd) {
    const board = Array(9).fill(''); for (const e of log) if (e.kind === 'stroke' && (e.color === '#1f7ae0' || e.color === '#e04848')) board[clampTo(Math.floor((deep(e) - 46) / 53), 0, 2) * 3 + clampTo(Math.floor((mid(e) - 57) / 67), 0, 2)] = e.color === '#1f7ae0' ? 'X' : 'O';
    if (!words(log).some(e => /thy move/.test(e.text))) return; let i = finish(board, 'X'); if (i < 0 && rnd() < 0.8) i = finish(board, 'O'); if (i < 0) i = !board[4] && rnd() < 0.6 ? 4 : -1; if (i < 0) { const free = board.map((v, n) => (v ? -1 : n)).filter(n => n >= 0); i = free[Math.floor(rnd() * free.length)]; } if (i !== undefined) hand.key(String(i + 1));
  } },
  twentyforty: { every: 0.6, late: 0, games: 12, act(log, hand, rnd) {
    const g = Array.from({ length: 4 }, () => Array(4).fill(0)); for (const e of words(log)) if (/^\d+$/.test(e.text) && mid(e) > 69 && mid(e) < 241) { const r = Math.floor((deep(e) - 30) / 43), c = Math.floor((mid(e) - 69) / 43); if (g[r]) g[r][c] = Number(e.text); }
    const columns = g[0].map((_, c) => g.map(row => row[c])), back = (lines) => lines.map(line => [...line].reverse()), ways = { ArrowDown: back(columns), ArrowRight: back(g), ArrowLeft: g, ArrowUp: columns }, worth = Object.entries(ways).map(([key, lines], n) => { let sum = 0, moves = false; for (const line of lines) { const [out, joined] = pushed(line); sum += joined; if (out.some((v, i) => v !== line[i])) moves = true; } return { key, worth: moves ? sum - n * 1.5 + rnd() * 5 : -1e9 }; });
    hand.key(worth.reduce((a, b) => (b.worth > a.worth ? b : a)).key);
  } },
};
const clampTo = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** One game, from the first second to the last. look(game): somebody who watches it, three times a second. → its score, 0 … 100 */
export function playMini(stage, id, level, seed, seconds, look) {
  const { createMinigameInstance, miniWindow } = stage.run('({ createMinigameInstance, miniWindow })'), player = PLAYERS[id], rnd = dice(seed * 7919 + 13), me = {}, seen = []; stage.roll(seed);
  const mini = createMinigameInstance(id, { worldId: 1, level, seconds }), { x, y, k } = miniWindow(), at = (px, py) => ({ clientX: x + px * k, clientY: y + py * k });
  const hand = { key(key) { mini.handleInput({ type: 'keydown', key }); mini.handleInput({ type: 'keyup', key }); }, move(px, py) { mini.handleInput({ type: 'mousemove', ...at(px, py) }); }, press(px, py) { mini.handleInput({ type: 'mousemove', ...at(px, py) }); mini.handleInput({ type: 'mousedown', ...at(px, py) }); mini.handleInput({ type: 'mouseup', ...at(px, py) }); } };
  mini.wait = 0; for (let t = 0, next = 0, looked = 0; t < 90 && !mini.isDone(); t += 1 / 60) {
    if (look && t >= looked) { looked += 1 / 3; look(mini); }
    if (!mini.over && t >= next) { next += player.every; seen.push([t, stage.draw(() => mini.render())]); while (seen.length > 1 && seen[1][0] <= t - player.late + 1e-6) seen.shift(); player.act(seen[0][1], hand, rnd, me); }
    mini.update(1 / 60);
  }
  return mini.getScore();
}
export const PLAYED = Object.keys(PLAYERS);
/** A whole game in every cabinet, watched on its page with HIGH CONTRAST and at both sizes. → what stays too faint from one look to the next (a ball that passes behind a name is gone by then), and everything that was read */
export function watch(stage) {
  const weak = new Set(), read = new Set();
  for (const id of PLAYED) {
    const last = [[], []]; openPage(stage, 'arcade'); stage.run(`startArcade(ARCADE_GAME_IDS.indexOf('${id}'))`);
    playMini(stage, id, 'normal', 1, undefined, (mini) => [100, 150].forEach((size, i) => {
      mini.begun = true; stage.run('st').arcadeMini = mini; stage.run(`Object.assign(st.settings, { large: ${size > 100}, contrast: true }); drawScreen()`); const log = stage.draw('drawScreen()'), now = faint(log, 7); stage.run('Object.assign(st.settings, { large: false, contrast: false })');
      for (const e of reads(log)) read.add(`${id}: ${e.text}`); for (const what of now) if (last[i].includes(what)) weak.add(`${id}, ${size} %: ${what}`); last[i] = now;
    }));
  }
  return { weak: [...weak], read };
}
/** How a simple player does on each level. → { easy, normal, hard }: its mean score, 0 … 100 */
export const measure = (stage, id) => Object.fromEntries(['easy', 'normal', 'hard'].map(level => { const { games, seconds } = PLAYERS[id]; let sum = 0; for (let i = 1; i <= games; i++) sum += playMini(stage, id, level, i, seconds); return [level, sum / games]; }));
