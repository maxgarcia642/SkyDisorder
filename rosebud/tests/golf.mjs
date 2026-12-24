// The golf without a screen: clubs, every designed hole, putting, penalties, and that better players score better.
// Run: node rosebud/tests/golf.mjs   (about ten seconds)
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import vm from 'vm';

const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
for (const [file, name] of [['golf/worlds.js', 'WORLDS'], ['golf/flight.js', 'GolfFlight'], ['golf/course.js', 'GolfCourse'], ['golf/round.js', 'GolfRound']])
  vm.runInThisContext(readFileSync(join(src, file), 'utf8') + `\n;globalThis.${name} = ${name};`, { filename: file });

const { CLUBS, YD, fullDistance } = GolfFlight, FT = 0.3048, results = [];
const check = (name, fn) => { try { const note = fn(); results.push(['PASS', note ? `${name}: ${note}` : name]); } catch (e) { results.push(['FAIL', `${name} — ${e.message}`]); } };
const must = (ok, text) => { if (!ok) throw new Error(text); };
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const holes = []; for (const w of WORLDS) w.pars.forEach((par, i) => holes.push(GolfCourse.build(w.id, i + 1, par)));
/** Play the current shot of a round to its end, without waiting for the pictures. */
const finish = (round) => { round.fly.i = round.fly.frames; round.settle(); };

check('the bag runs from a driver of 230 to 300 yards down to a putter', () => {
  const far = CLUBS.filter(c => !c.putter).map(c => fullDistance(c) / YD);
  far.forEach((d, i) => must(!i || d < far[i - 1], `club ${i} (${d.toFixed(0)} yd) is not shorter than the one before it`));
  must(far[0] >= 230 && far[0] <= 300, `the driver goes ${far[0].toFixed(0)} yd`); must(CLUBS[CLUBS.length - 1].putter, 'the last club is not the putter');
  return `${far[0].toFixed(0)} yd … ${far[far.length - 1].toFixed(0)} yd`;
});

check('all designed holes: the tee is a tee, the pin is on the green, the length suits the par', () => {
  must(holes.length === WORLDS.reduce((n, w) => n + w.holes, 0), `${holes.length} holes built`);
  for (const h of holes) {
    const yards = h.metres / YD, id = `${h.world}.${h.number} ${h.name}`;
    must(h.surfaceAt(0, 1) === 'tee', `${id}: the ball does not start on the tee`); must(h.surfaceAt(h.pin.x, h.pin.y) === 'green', `${id}: the pin is not on the green`);
    must(h.par === 3 ? yards > 90 && yards < 260 : h.par === 4 ? yards > 240 && yards < 480 : yards > 430 && yards < 640, `${id}: ${yards.toFixed(0)} yd for a par ${h.par}`);
  }
  return `${holes.length} holes`;
});

check('a hole is the same hole every time it is built', () => {
  const a = GolfCourse.build(3, 2, 4), b = GolfCourse.build(3, 2, 4);
  must(a.pin.x === b.pin.x && a.pin.y === b.pin.y && a.metres === b.metres && a.trees.length === b.trees.length, 'two builds differ');
  const one = GolfRound.playOut({ hole: a, seed: 7, skill: 0.3 }), two = GolfRound.playOut({ hole: b, seed: 7, skill: 0.3 });
  must(one.strokes === two.strokes && one.spots.every((s, i) => s.to.x === two.spots[i].to.x), 'the same seed played it differently');
});

check('a machine plays every hole in par or better, so every hole can be played', () => {
  const over = holes.map(h => { const o = GolfRound.playOut({ hole: h, seed: 3, skill: 1 }).over; must(!o.pickedUp && o.overPar <= 1, `${h.world}.${h.number} ${h.name}: ${o.strokes} strokes on a par ${h.par}`); return o.overPar; });
  must(mean(over) < 0, `it averages ${mean(over).toFixed(2)} over par`); return `${mean(over).toFixed(2)} to par on average`;
});

check('the mark on the meter is where a putt has to be hit: short ones drop, none is marked at full power', () => {
  let near = 0, holed = 0;
  for (const h of holes.filter((_, i) => i % 3 === 0)) for (const feet of [4, 8, 20]) for (let k = 0; k < 6; k++) {
    const a = k * 1.047 + 0.3, x = h.pin.x + Math.sin(a) * feet * FT, y = h.pin.y + Math.cos(a) * feet * FT; if (h.surfaceAt(x, y) !== 'green') continue;
    const r = new GolfRound.Round({ hole: h, seed: 1, at: { x, y, strokes: 2, putts: 0, penalties: 0, shots: [] } });
    must(r.putting, 'on the green the putter is not in the hand'); must(!r.plan.short && r.plan.power < 1, `${feet} ft on ${h.name}: the mark says ${Math.round(r.plan.power * 100)}%`);
    if (feet === 4) { near++; holed += GolfRound.trace(r.spec(r.plan.power)).shot.holed; }
  }
  must(holed / near > 0.85, `only ${holed} of ${near} four-footers drop`); return `${holed} of ${near} four-footers drop`;
});

check('water costs a stroke and a drop on dry land; out of bounds costs a stroke and is played again', () => {
  let wet = 0, out = 0;
  for (const h of holes) for (let seed = 1; seed <= 6; seed++) {
    const { spots } = GolfRound.playOut({ hole: h, seed, skill: -0.8 });
    spots.forEach((s, i) => {
      if (!s.penalty) return; must(s.paid === 2, `${h.name}: a lost ball cost ${s.paid} strokes`); const next = spots[i + 1]; if (!next) return;
      if (s.lie === 'water') { wet++; must(h.surfaceAt(next.from.x, next.from.y) !== 'water', `${h.name}: the drop is in the water`); }
      else { out++; must(Math.hypot(next.from.x - s.from.x, next.from.y - s.from.y) < 0.01, `${h.name}: after out of bounds the ball is not where it was`); }
    });
  }
  must(wet > 0 && out > 0, `seen: ${wet} in the water, ${out} out of bounds`); return `${wet} in the water, ${out} out of bounds`;
});

check('nobody is kept on a hole for ever: at par plus four the ball is picked up', () => {
  const h = holes[0], r = new GolfRound.Round({ hole: h, seed: 2 });
  for (let i = 0; i < 30 && !r.over; i++) { r.phase = 'ready'; r.clubNo = CLUBS.length - 2; r.swing(0.05, 0); finish(r); }
  must(r.over && r.over.pickedUp && r.over.strokes === h.par + 4, `ended with ${r.over && r.over.strokes} strokes`);
});

check('a mulligan takes back the whole swing, a putt too; and after the last stroke allowed nothing is tapped in', () => {
  const h = holes[0], spot = { x: h.pin.x, y: h.pin.y - 2 }, at = (strokes) => ({ ...spot, strokes, putts: 0, penalties: 0, shots: [] }); must(h.surfaceAt(spot.x, spot.y) === 'green', 'two metres short of the pin is not on the green');
  const edge = { ...h, surfaceAt: (x, y) => (Math.hypot(x - h.pin.x, y - h.pin.y) > 3 ? 'ob' : h.surfaceAt(x, y)) };            // the same hole, out of bounds three metres from the pin
  const r = new GolfRound.Round({ hole: edge, seed: 1, mods: { mulligans: 1 }, at: at(2) }); must(r.putting, 'on the green the putter is not in the hand');
  r.aim += Math.PI; r.rangeNo = GolfFlight.PUTTS.length - 1; r.swing(0.5, 0); must(r.strokes === 3 && r.putts === 1, 'the putt was not counted'); finish(r);
  must(r.strokes === 2 && r.putts === 0 && !r.shots.length && !r.mods.mulligans && !r.over, `after the mulligan: ${r.strokes} strokes, ${r.putts} putts, ${r.shots.length} shots`);
  const close = (strokes) => {                                                                                                   // a putt that stops within the tap-in, with so many strokes played before it
    const p = new GolfRound.Round({ hole: h, seed: 1, at: at(strokes) }); let power = 0;
    for (let k = 0.2; k < 1.05 && !power; k += 0.01) { const { shot } = GolfRound.trace(p.spec(k)); if (!shot.holed && h.toPin(shot.x, shot.y) <= 0.5 && h.surfaceAt(shot.x, shot.y) === 'green') power = k; }
    must(power, 'no putt stops next to the hole'); p.swing(power, 0); finish(p); return p.over;
  };
  const tapped = close(h.par + 2), last = close(h.par + 3);
  must(tapped && !tapped.pickedUp && tapped.strokes === h.par + 4 && tapped.putts === 2, `with a stroke to spare: ${JSON.stringify(tapped)}`);
  must(last && last.pickedUp && last.strokes === h.par + 4 && last.putts === 1, `after the last stroke: ${JSON.stringify(last)}`);
});

check('a rock stops a rolling ball; a ball that lies against it can be hit away from it, but not through it', () => {
  const { Shot, FLAT } = GolfFlight, rock = { x: 0, y: 10, z: -0.15, r: 1.5, h: 1.2, solid: true }, hole = { ...FLAT, trees: [rock], treeTop: 1.05 }, clangs = (s) => s.events.filter(e => e.type === 'clang').length;
  const free = new Shot({ hole: FLAT, from: { x: 0, y: 0 }, aim: 0, speed: 9 }).run(), roll = new Shot({ hole, from: { x: 0, y: 0 }, aim: 0, speed: 9 }).run();
  must(free.y > rock.y + rock.r, `without the rock the ball only rolls ${free.y.toFixed(1)} m`); must(clangs(roll) === 1 && roll.y < rock.y - rock.r, `with the rock it stops at ${roll.y.toFixed(2)} m after ${clangs(roll)} clangs`);
  const beside = { x: 0, y: rock.y - rock.r + 0.4 }, chip = (aim) => new Shot({ hole, from: beside, aim, speed: 30, up: 20, spin: 500 }).run();
  const away = chip(Math.PI), into = chip(0);
  must(!clangs(away) && away.y < -20, `away from the rock: ${clangs(away)} clangs, at ${away.y.toFixed(1)} m`); must(clangs(into) === 1 && into.y < beside.y, `into the rock: ${clangs(into)} clangs, at ${into.y.toFixed(1)} m`);
  const putt = (aim) => new Shot({ hole, from: beside, aim, speed: 3 }).run();
  must(!clangs(putt(Math.PI)) && putt(Math.PI).y < beside.y - 1, 'a ball rolled away from the rock was held by it'); must(putt(0).y < rock.y, 'a ball rolled into the rock from beside it went through');
});

check('a hole that was left can be taken up again where the ball lay', () => {
  const h = holes[4], a = new GolfRound.Round({ hole: h, seed: 9 }); a.swing(a.plan.power, 0); finish(a);
  const kept = JSON.parse(JSON.stringify(a.keep())), b = new GolfRound.Round({ hole: h, seed: 9, at: kept });
  must(b.strokes === a.strokes && Math.hypot(b.ball.x - a.ball.x, b.ball.y - a.ball.y) < 1e-9 && b.shots.length === a.shots.length, 'the round came back differently');
});

check('timing matters: a late hit slices right, an early one hooks left, a clean one flies straight', () => {
  const side = (miss) => { const r = new GolfRound.Round({ hole: GolfFlight.FLAT ? holes[0] : holes[0], seed: 4, wind: { x: 0, y: 0 } }); r.swing(r.plan.power, miss); finish(r); const s = r.shots[0], a = r.aim; return (s.to.x - s.from.x) * Math.cos(a) - (s.to.y - s.from.y) * Math.sin(a); };
  const clean = side(0), late = side(-0.08), early = side(0.08); must(late > clean + 4 && early < clean - 4, `clean ${clean.toFixed(1)} m, late ${late.toFixed(1)} m, early ${early.toFixed(1)} m to the right`);
  return `late ${late.toFixed(0)} m right, early ${(-early).toFixed(0)} m left`;
});

check('STEADY SWING: two presses hit the ball, there is no third to time, and it never flies as far off the line as a mistimed swing', () => {
  const aside = (r) => { const s = r.shots[0], a = r.aim; return (s.to.x - s.from.x) * Math.cos(a) - (s.to.y - s.from.y) * Math.sin(a); }, calm = { x: 0, y: 0 };
  const plain = new GolfRound.Round({ hole: holes[0], seed: 4, wind: calm }); plain.press(); plain.pos = plain.plan.power; plain.press(); must(plain.phase === 'timing', `without it the second press leads to "${plain.phase}"`);
  const off = (miss) => { const r = new GolfRound.Round({ hole: holes[0], seed: 4, wind: calm }); r.swing(r.plan.power, miss); finish(r); return aside(r); }, clean = off(0), wild = Math.min(Math.abs(off(-0.08) - clean), Math.abs(off(0.08) - clean));
  let worst = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const r = new GolfRound.Round({ hole: holes[0], seed, wind: calm, mods: { steady: true } }); must(r.press() && r.phase === 'power', 'the first press does not start the swing');
    r.pos = r.plan.power; must(r.press() && r.phase === 'flight', `after the second press the round is in "${r.phase}"`); finish(r); worst = Math.max(worst, Math.abs(aside(r) - clean));
  }
  must(worst < wild, `the worst of 60 steady swings is ${worst.toFixed(1)} m off the line; a mistimed swing is ${wild.toFixed(1)} m off`);
  return `at most ${worst.toFixed(1)} m off the line in 60 swings (a mistimed one: ${wild.toFixed(1)} m)`;
});

check('better players need fewer strokes', () => {
  const sample = holes.filter((_, i) => i % 2 === 0), score = (skill) => mean(sample.flatMap(h => [1, 2, 3].map(seed => GolfRound.playOut({ hole: h, seed, skill }).over.overPar)));
  const weak = score(-0.5), fair = score(0.1), good = score(0.7); must(weak > fair + 0.3 && fair > good + 0.2, `to par: weak ${weak.toFixed(2)}, fair ${fair.toFixed(2)}, good ${good.toFixed(2)}`);
  return `to par: weak +${weak.toFixed(2)}, fair ${fair.toFixed(2)}, good ${good.toFixed(2)}`;
});

let failed = 0;
for (const [status, name] of results) { console.log(`${status === 'PASS' ? '  ✓' : '  ✗'} ${name}`); if (status === 'FAIL') failed++; }
console.log(failed === 0 ? `ALL ${results.length} GOLF CHECKS PASSED` : `${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
