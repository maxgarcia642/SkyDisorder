/**
 * SkyDisorder golf — the drawings: what stands around on each world's course, the golfer, the flag.
 *
 * A picture is 100 units high with its foot at 0,0 and y going up, so its numbers fit the sizes in GolfCourse.STYLES:
 * a tree of radius 3 m and height 12 m may be 25 units wide to each side.
 */
const GolfArt = (() => {
  const INK = '#1b1026', TAU = Math.PI * 2; let c = null, thin = 1.3;

  // ── pens ─────────────────────────────────────────────────────────────────────────────────
  const done = (color, line = thin) => { if (color) { c.fillStyle = color; c.fill(); } if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); } };
  const poly = (color, p, line) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], -p[i + 1]); c.closePath(); done(color, line); };
  const box = (color, x, y, w, h, line) => poly(color, [x, y, x + w, y, x + w, y + h, x, y + h], line);
  const oval = (color, x, y, rx, ry = rx, line, turn = 0) => { c.beginPath(); c.ellipse(x, -y, rx, ry, turn, 0, TAU); done(color, line); };
  const rod = (color, wide, p, line = thin) => { c.lineCap = c.lineJoin = 'round'; for (const [col, w] of line ? [[INK, wide + line * 2], [color, wide]] : [[color, wide]]) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], -p[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } };
  const word = (text, x, y, size, color = INK, turn = 0) => { c.save(); c.translate(x, -y); c.rotate(turn); c.font = `900 ${size}px "Arial Black", Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(text, 0, 0); c.restore(); };
  const glow = (color, x, y, r) => { const g = c.createRadialGradient(x, -y, 0, x, -y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, -y - r, r * 2, r * 2); };
  const star = (color, x, y, r, n = 12, inner = 0.78, line) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, k = i % 2 ? inner : 1; p.push(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } poly(color, p, line); };
  const shade = (p, k = 0.18) => poly(`rgba(20,8,40,${k})`, p, 0);

  const PICTURES = {
    // 1 The Grease Trap
    fries() {
      [[-19, 74, -4], [-12, 90, -2], [-5, 82, 1], [3, 97, 0], [10, 86, 2], [17, 78, 5], [-15, 66, -6], [-1, 72, 0], [7, 70, 3], [14, 64, 6]].forEach(([x, y, lean], i) => { poly(i % 3 ? '#ffd23e' : '#ffc02a', [x - 3, 30, x + 3, 30, x + 3 + lean, y, x - 3 + lean, y]); poly('#fff0a0', [x - 2, 32, x - 0.6, 32, x - 0.6 + lean, y - 1, x - 2 + lean, y - 1], 0); });
      poly('#dd2a2e', [-18, 0, 18, 0, 25, 47, 12, 42, 0, 40, -12, 42, -25, 47]); poly('#fff3df', [-6, 0, 6, 0, 8, 40.5, -8, 40.5], 0); shade([10, 0, 18, 0, 25, 47, 14, 43]); word('$', 0, 20, 17, '#dd2a2e');
    },
    cup() { rod('#ff5a5a', 3, [3, 76, 9, 100, 17, 99]); poly('#fdf7ea', [-17, 0, 17, 0, 24, 70, -24, 70]); poly('#e8452f', [-19.4, 24, 19.4, 24, 21.6, 46, -21.6, 46], 0); word('XXL', 0, 35, 14, '#fff'); shade([9, 0, 17, 0, 24, 70, 14, 70]); box('#e9ddca', -27, 70, 54, 7); },
    nugget() { c.beginPath(); c.moveTo(-46, -20); c.bezierCurveTo(-52, -70, -26, -98, -2, -88); c.bezierCurveTo(24, -104, 52, -74, 46, -40); c.bezierCurveTo(52, -10, 26, 2, 0, 0); c.bezierCurveTo(-26, 4, -44, 0, -46, -20); done('#d98a2c', 3.5); for (const [x, y, r] of [[-22, 62, 6], [8, 72, 7], [26, 48, 6], [-6, 40, 5], [-28, 30, 5], [14, 22, 6]]) oval('#f0b04c', x, y, r, r * 0.7, 0); shade([-40, 4, 40, 4, 46, 30, 0, 14, -44, 20], 0.22); },
    onion() { oval('#d9983e', 0, 46, 48, 46, 4); oval('#6b4a1a', 0, 44, 24, 22, 3); oval('rgba(255,235,170,.7)', -24, 66, 10, 6, 0, -0.7); },
    bucket() { for (const [x, y, r] of [[-20, 66, 12], [-4, 74, 13], [14, 70, 12], [24, 62, 9], [-28, 60, 8]]) { oval('#e2a045', x, y, r, r * 0.85); oval('#f4c878', x - 3, y + 4, r * 0.4, r * 0.25, 0); } poly('#fff', [-24, 0, 24, 0, 34, 62, -34, 62]); for (let i = -2; i <= 2; i++) if (i % 2 === 0) poly('#d7262b', [i * 9.6 - 4.8, 0, i * 9.6 + 4.8, 0, i * 13.6 + 6.8, 62, i * 13.6 - 6.8, 62], 0); poly('#ffe08a', [-24, 20, 24, 20, 26.5, 40, -26.5, 40]); word('NOW HIRING', 0, 33.5, 6.4); word('(ALWAYS)', 0, 26, 5, '#b3202a'); shade([14, 0, 24, 0, 34, 62, 22, 62]); },
    // 2 Fluorescent Purgatory
    shelf() { box('#5a6b80', -29, 0, 58, 97); const colors = ['#f25f5c', '#ffe066', '#70c1b3', '#4a90d9', '#f7a1c4', '#fff']; for (let row = 0; row < 4; row++) { box('#2c3a4d', -26, 5 + row * 23, 52, 19, 0); for (let i = 0; i < 6; i++) box(colors[(i * 5 + row * 2) % 6], -25 + i * 8.6, 5 + row * 23, 7.4, 9 + ((i * 7 + row * 3) % 8), 0.8); } word('AISLE 404', 0, 97, 0); box('#ffe066', -20, 88, 40, 9); word('AISLE 404', 0, 92.4, 6.6); shade([22, 0, 29, 0, 29, 97, 22, 97]); },
    lamp() { glow('rgba(255,255,220,.75)', 0, 88, 18); rod('#7c8894', 3.4, [0, 0, 0, 88]); box('#56616c', -5, 0, 10, 5); box('#cfd8df', -16, 88, 32, 6); box('#fffde0', -14, 85.5, 28, 3.4, 0.8); },
    carts() { for (let i = 2; i >= 0; i--) { const x = i * 11 - 14; poly('#b9c6d3', [x - 30, 74, x + 26, 68, x + 18, 28, x - 20, 28], 2.4); for (let k = 0; k < 4; k++) rod('#75879a', 1.4, [x - 24 + k * 13, 72 - k, x - 16 + k * 10, 29], 0); rod('#75879a', 1.4, [x - 26, 52, x + 22, 49], 0); rod('#e23b3b', 4, [x - 38, 84, x - 28, 80], 1.2); oval('#333', x - 14, 10, 7, 8, 1.5); oval('#333', x + 12, 10, 7, 8, 1.5); } },
    basket() { poly('#e23b3b', [-34, 4, 34, 4, 46, 58, -46, 58], 3); for (let i = -2; i < 3; i++) rod('#a71f25', 3, [i * 13, 9, i * 16, 52], 0); rod('#444', 5, [-34, 58, 0, 96, 34, 58], 1.5); },
    sale() { rod('#6f7f90', 4, [-24, 0, -24, 40]); rod('#6f7f90', 4, [24, 0, 24, 40]); box('#ffe34d', -37, 34, 74, 54, 2); box('#e02f2f', -37, 66, 74, 22, 2); word('SALE', 0, 77, 20, '#fff'); word('WAS $9.99', 0, 57, 8); word('NOW $9.99', 0, 45, 10, '#e02f2f'); star('#fff', 32, 92, 10, 9); word('WOW', 32, 92, 5.5, '#e02f2f'); },
    // 3 Last Mile Limbo
    boxes() { [[-24, 0, 44, 30, '#c99a62'], [-17, 30, 36, 24, '#d8aa72'], [-22, 54, 32, 22, '#bf8d55'], [-9, 76, 27, 20, '#d8aa72']].forEach(([x, y, w, h, col], i) => { box(col, x, y, w, h); box('#efd3a2', x + w * 0.42, y, w * 0.16, h, 0); shade([x + w * 0.8, y, x + w, y, x + w, y + h, x + w * 0.8, y + h], 0.14); if (i % 2 === 0) word('THIS WAY UP', x + w / 2, y + 6, 4.6, '#7a4d1c', Math.PI); else { poly('#7a4d1c', [x + 5, y + 5, x + 9, y + 11, x + 13, y + 5], 0); } }); },
    crate() { box('#a8743c', -46, 0, 92, 86, 3.5); for (const y of [4, 60]) box('#c08a4c', -46, y, 92, 18, 2.5); rod('#8a5a28', 9, [-36, 22, 36, 62], 2); word('FRAGILE', 0, 41, 17, '#5c1a12', 0.05); },
    cone() { poly('#ff7a1a', [-24, 8, 24, 8, 7, 96, -7, 96], 3.5); poly('#fff', [-17, 40, 17, 40, 12.5, 62, -12.5, 62], 0); box('#d85f0c', -40, 0, 80, 11, 3); },
    drone() { rod('#566', 3, [-28, 82, 28, 82]); for (const x of [-30, 30]) { oval('rgba(200,220,255,.55)', x, 90, 19, 3, 0.8); rod('#333', 2, [x, 82, x, 90]); } poly('#e9eef5', [-17, 72, 17, 72, 21, 86, -21, 86], 1.8); oval('#2ff0ff', 0, 78, 4.5, 4.5, 1.4); rod('#889', 1, [-9, 72, -9, 56], 0); rod('#889', 1, [9, 72, 9, 56], 0); box('#c99a62', -15, 32, 30, 25, 1.8); box('#efd3a2', -3, 32, 6, 25, 0); word('LATE', 0, 40, 7, '#7a1a12'); },
    // 4 The Rebrand Asylum
    paint() { rod('#8a5cc0', 6, [0, 0, 0, 46]); c.beginPath(); c.moveTo(-28, -52); c.bezierCurveTo(-30, -84, -10, -100, 2, -97); c.bezierCurveTo(24, -98, 32, -74, 27, -50); c.bezierCurveTo(24, -28, 19, -36, 17, -46); c.bezierCurveTo(14, -58, 8, -24, 4, -40); c.bezierCurveTo(0, -56, -6, -20, -10, -40); c.bezierCurveTo(-14, -56, -26, -28, -28, -52); done('#ff5fb0'); oval('rgba(255,255,255,.65)', -12, 80, 7, 10, 0, 0.6); oval('#ff93cb', 10, 62, 8, 6, 0); },
    balloon() { [[-9, 70, '#ffd23e'], [9, 72, '#4fd1ff'], [0, 86, '#ff5fb0'], [-11, 88, '#8bf0a7'], [12, 89, '#b58cff']].forEach(([x, y, col]) => { rod('#fff', 0.6, [x, y - 10, 0, 6], 0); oval(col, x, y, 8.4, 10.5); oval('rgba(255,255,255,.7)', x - 3, y + 4, 2, 3, 0); }); box('#8a5cc0', -4, 0, 8, 7); },
    swatch() { [['#ff5fb0', -0.5], ['#ffa14a', -0.25], ['#ffe066', 0], ['#7be3a4', 0.25], ['#6ab7ff', 0.5]].forEach(([col, a]) => { c.save(); c.translate(0, -6); c.rotate(a); box(col, -11, 0, 22, 78, 3); box('#fff', -11, 0, 22, 22, 3); c.restore(); }); oval('#ddd', 0, 14, 5, 5, 2); },
    sticker() { rod('#8a5cc0', 6, [0, 0, 0, 40], 2); star('#ffe34d', 0, 62, 37, 14, 0.8, 3); word('NEW', 0, 63, 24, '#e0217f', -0.15); },
    newsign() { rod('#5b3a86', 4, [-22, 0, -22, 44]); rod('#5b3a86', 4, [22, 0, 22, 44]); glow('rgba(255,90,180,.45)', 0, 66, 46); box('#2a1140', -38, 42, 76, 48, 2); word('SWAMP', 0, 79, 10, '#8b7a9c'); rod('#ff4f4f', 1.6, [-20, 78, 20, 80], 0); word('swmp.', 0, 61, 18, '#ff8fd0'); word('A NEW CHAPTER', 0, 48, 5.6, '#8bf0ff'); },
    // 5 Whiteboard Thunderdome
    marker() { box('#f4f6fa', -13, 0, 26, 62); box('#2f7bff', -14.5, 52, 29, 30); poly('#2f7bff', [-9, 82, 9, 82, 6, 94, -6, 94]); poly('#0d3fa8', [-4, 94, 4, 94, 2.5, 100, -2.5, 100]); word('DRY', 0, 38, 9, '#2f7bff'); word('ERASE', 0, 28, 6.6, '#2f7bff'); shade([6, 0, 13, 0, 13, 62, 6, 62]); box('rgba(255,255,255,.4)', -11, 54, 4, 26, 0); },
    easel() { rod('#7a5a3a', 3, [-20, 0, -6, 92]); rod('#7a5a3a', 3, [20, 0, 6, 92]); rod('#7a5a3a', 3, [0, 6, 0, 92]); box('#fff', -26, 32, 52, 56); rod('#e23b3b', 2.4, [-19, 42, -8, 52, 0, 46, 17, 76], 0); poly('#e23b3b', [17, 82, 10, 75, 21, 72], 0); word('UP?', -11, 78, 10, '#2f7bff'); box('#4a5a70', -28, 86, 56, 5); },
    eraser() { box('#2f3b52', -46, 6, 92, 34, 3); box('#c98f55', -46, 38, 92, 40, 3); box('#e0ab72', -46, 62, 92, 16, 0); word('CTRL+Z', 0, 54, 17, '#6b3f16'); },
    note() { poly('#ffe66b', [-38, 6, 36, 2, 40, 84, -34, 88], 3); shade([-38, 6, 36, 2, 37, 14, -37, 18], 0.12); rod('#8b7a22', 3, [-22, 66, 24, 63], 0); rod('#8b7a22', 3, [-22, 50, 20, 47], 0); rod('#8b7a22', 3, [-22, 34, 4, 32], 0); },
    board() { rod('#8794a6', 3.4, [-28, 0, -24, 34]); rod('#8794a6', 3.4, [28, 0, 24, 34]); box('#f7f9fc', -38, 30, 76, 60, 2.4); rod('#2f7bff', 1.4, [0, 35, 0, 84], 0); rod('#2f7bff', 1.4, [-33, 59, 33, 59], 0); word('SYNERGY', -18, 76, 6, '#e23b3b'); word('ALSO', 18, 78, 5.5, '#2f7bff'); word('SYNERGY', 18, 71, 5.5, '#2f7bff'); word('?', -18, 45, 17, '#333'); oval(null, 18, 46, 10, 8, 1.6); word('US', 18, 46, 7, '#13a05a'); box('#b7c2d0', -38, 27, 76, 4, 1.4); },
    // 6 The Algorithm Séance
    rack() { box('#141a33', -23, 0, 46, 98); for (let i = 0; i < 9; i++) { box('#27305c', -19, 5 + i * 10.2, 38, 7.6, 0.6); for (let k = 0; k < 6; k++) oval(['#2ff0ff', '#ff4fd8', '#7dff9b'][(i * 2 + k * 5) % 3], -15 + k * 4.6, 8.8 + i * 10.2, 1.3, 1.3, 0); box('#3f4c8c', 11, 6.5 + i * 10.2, 6, 4.6, 0); } glow('rgba(47,240,255,.35)', 0, 50, 26); },
    candle() { glow('rgba(255,190,90,.8)', 0, 88, 19); poly('#d9c4ff', [-15, 0, 15, 0, 14, 68, 9, 72, 3, 67, -4, 73, -14, 69]); poly('#f3e9ff', [-15, 26, -10, 24, -9, 70, -14, 69], 0); oval('#b9a0ea', 9, 40, 3, 11, 0); rod('#333', 1.6, [0, 70, 0, 77], 0); c.beginPath(); c.moveTo(0, -99); c.bezierCurveTo(11, -86, 7, -75, 0, -75); c.bezierCurveTo(-7, -75, -10, -85, 0, -99); done('#ffb52e', 1); oval('#fff6c8', 0, 80, 2.6, 4.4, 0); word('?', 0, 40, 17, '#8a66cc'); },
    orb() { glow('rgba(180,120,255,.8)', 0, 58, 48); poly('#4a2d73', [-26, 0, 26, 0, 17, 22, -17, 22], 3); oval('#8f5cff', 0, 56, 34, 34, 3); oval('#d9c0ff', -10, 68, 10, 7, 0, -0.6); word('404', 2, 52, 18, '#fff'); },
    rune() { glow('rgba(47,240,255,.6)', 0, 45, 46); poly('#39406f', [-24, 0, 24, 0, 28, 58, 10, 90, -18, 82, -30, 44], 3); rod('#2ff0ff', 4, [-8, 20, -8, 66, 10, 54, -8, 42, 12, 22], 0); },
    eye() { glow('rgba(255,79,216,.45)', 0, 58, 46); poly('#251a52', [-38, 12, 38, 12, 0, 96], 2.4); poly('#40308a', [-29, 17, 29, 17, 0, 82], 0); c.beginPath(); c.moveTo(-19, -40); c.quadraticCurveTo(0, -60, 19, -40); c.quadraticCurveTo(0, -22, -19, -40); done('#fff', 1.4); oval('#2ff0ff', 0, 40, 8, 8, 1.4); oval('#0a0a20', 0, 40, 3.6, 5, 0); box('#251a52', -30, 0, 60, 12, 1.6); word('RECOMMENDED', 0, 6, 6.4, '#2ff0ff'); },
    // 7 The Term-Sheet Coliseum
    palm() { rod('#a8742c', 5, [-4, 0, -2, 28, 2, 54, 1, 76]); for (let i = 1; i < 8; i++) rod('#7d5118', 0.9, [-6 + i * 0.7, i * 9, i * 0.8 - 0.5, i * 9 + 1.5], 0); [[-26, 74], [-24, 92], [-8, 100], [11, 99], [25, 90], [26, 72], [-15, 64], [15, 63]].forEach(([x, y], i) => { c.beginPath(); c.moveTo(1, -78); c.quadraticCurveTo(x * 0.5, -(y + 13), x, -y); c.quadraticCurveTo(x * 0.5, -(y - 1), 1, -78); done(i % 2 ? '#e8b92e' : '#c99a1c', 1); }); for (const x of [-5, 1, 7]) { oval('#ffe066', x, 72, 3.8, 3.8, 1); word('$', x, 72, 5.4, '#8a5c00'); } },
    cactus() { rod('#3f9a4c', 13, [0, 0, 0, 88], 1.6); rod('#3f9a4c', 8, [0, 36, -18, 40, -18, 62], 1.6); rod('#3f9a4c', 8, [0, 48, 18, 52, 18, 76], 1.6); rod('#3f9a4c', 13, [0, 20, 0, 80], 0); for (const x of [-3.4, 0, 3.4]) rod('#2b7538', 0.8, [x, 4, x, 86], 0); poly('#e23b3b', [-3, 66, 3, 66, 4.6, 38, 0, 32, -4.6, 38]); poly('#fff', [-8, 70, 0, 65, 8, 70, 0, 72]); },
    chest() { for (const [x, y] of [[-24, 62], [-8, 70], [10, 68], [26, 61], [0, 60]]) oval('#ffd23e', x, y, 12, 9, 2.4); box('#8a5426', -44, 0, 88, 52, 3.5); box('#a96c36', -44, 34, 88, 18, 2.5); box('#ffd23e', -9, 22, 18, 26, 2.5); word('IOU', 0, 12, 14, '#ffe6a8'); },
    skull() { poly('#ffd98a', [-3, 74, 5, 74, 9, 100], 2.2); oval('#f7efdc', 0, 48, 34, 30, 3); box('#f7efdc', -17, 6, 34, 24, 3); oval('#2c2036', -13, 46, 9, 10, 0); oval('#2c2036', 13, 46, 9, 10, 0); for (const x of [-8, 0, 8]) rod('#b7a98c', 2, [x, 8, x, 20], 0); },
    pyramid() { poly('#e5b75a', [-38, 0, 38, 0, 0, 92], 2.4); shade([0, 92, 38, 0, 12, 0], 0.2); rod('#8a6420', 1.4, [-26, 28, 26, 28], 0); rod('#8a6420', 1.4, [-14, 57, 14, 57], 0); poly('#fff0b0', [-7.4, 74, 7.4, 74, 0, 92], 1.4); word('PREFERRED', 0, 63.5, 0); word('PREFERRED', 0, 42, 6.6, '#5a3c08'); word('EVERYONE ELSE', 0, 13, 7.6, '#5a3c08'); glow('rgba(255,240,160,.5)', 0, 88, 14); },
    // 8 The Golden Parachute Open
    cypress() { box('#6b4a2c', -2.5, 0, 5, 9); c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(14, -70, 17, -34, 11, -7); c.lineTo(-11, -7); c.bezierCurveTo(-17, -34, -14, -70, 0, -100); done('#2f6b48'); for (const [x, y] of [[-6, 24], [4, 38], [-3, 54], [4, 68], [-1, 82], [7, 18]]) oval('#418a5e', x, y, 3.6, 5.6, 0); shade([4, 7, 11, 7, 15, 40, 0, 100, 4, 60], 0.2); },
    chute() { c.beginPath(); c.moveTo(-28, -62); c.bezierCurveTo(-28, -108, 28, -108, 28, -62); c.quadraticCurveTo(21, -68, 14, -62); c.quadraticCurveTo(7, -68, 0, -62); c.quadraticCurveTo(-7, -68, -14, -62); c.quadraticCurveTo(-21, -68, -28, -62); done('#ffd23e'); c.beginPath(); c.moveTo(-14, -62); c.quadraticCurveTo(-12, -92, 0, -96); c.quadraticCurveTo(12, -92, 14, -62); c.quadraticCurveTo(7, -68, 0, -62); c.quadraticCurveTo(-7, -68, -14, -62); done('#fff3b0', 1); for (const x of [-28, -14, 0, 14, 28]) rod('#f5ead0', 0.8, [x, 62, 0, 24], 0); box('#6b3f1c', -11, 6, 22, 17); rod('#6b3f1c', 2, [-4, 23, -4, 27, 4, 27, 4, 23]); word('EXIT', 0, 14.5, 7, '#ffd23e'); },
    bust() { box('#d9d3c4', -34, 0, 68, 26, 3); word('FOUNDER', 0, 13, 13, '#8a8372'); poly('#f3efe4', [-30, 26, 30, 26, 22, 44, 9, 50, -9, 50, -22, 44], 3); oval('#f3efe4', 0, 70, 18, 22, 3); poly('#dcd6c6', [-19, 74, -16, 92, 2, 97, 17, 90, 19, 74, 10, 82, -8, 83], 2); oval('#8a8372', -6.5, 70, 2.4, 1.6, 0); oval('#8a8372', 6.5, 70, 2.4, 1.6, 0); rod('#8a8372', 1.6, [-5, 58, 5, 60], 0); },
    hedge() { box('#3d7a50', -46, 0, 92, 62, 3); for (let i = 0; i < 14; i++) oval('#529a66', -38 + (i * 29) % 78, 9 + (i * 17) % 46, 6, 4, 0); word('$', 0, 32, 38, '#2b5c3b'); },
    bell() { rod('#7a4a24', 5, [-26, 0, -26, 88]); rod('#7a4a24', 5, [26, 0, 26, 88]); rod('#7a4a24', 5, [-31, 88, 31, 88]); glow('rgba(255,215,90,.5)', 0, 54, 34); c.beginPath(); c.moveTo(-4, -80); c.bezierCurveTo(-19, -76, -14, -48, -22, -36); c.lineTo(22, -36); c.bezierCurveTo(14, -48, 19, -76, 4, -80); done('#ffd23e', 2); oval('#c9921a', 0, 33, 5, 5, 1.6); oval('rgba(255,255,255,.6)', -8, 60, 3, 11, 0, 0.12); box('#5a1f3a', -24, 4, 48, 14, 1.6); word('RING IT', 0, 11, 8, '#ffe6a8'); },
  };

  /** What a tree looks like from above, for the little map. */
  const TOPS = { fries: '#ffd23e', cup: '#fdf7ea', nugget: '#d98a2c', shelf: '#7f93aa', lamp: '#fffbd0', carts: '#b9c6d3', boxes: '#d8aa72', crate: '#a8743c', paint: '#ff5fb0', balloon: '#ffe066', swatch: '#6ab7ff', marker: '#2f7bff', easel: '#fff', eraser: '#c98f55', rack: '#2ff0ff', candle: '#ffb52e', orb: '#b48cff', palm: '#e8b92e', cactus: '#3f9a4c', chest: '#8a5426', cypress: '#418a5e', chute: '#ffd23e', bust: '#f3efe4' };
  /** Pictures without letters: these may also stand the other way round. */
  const MIRROR = new Set(['nugget', 'onion', 'lamp', 'carts', 'basket', 'cone', 'paint', 'balloon', 'swatch', 'note', 'rack', 'rune', 'cactus', 'skull', 'cypress']);
  const CROWD = ['becky', 'chad', 'cody', 'fran', 'larry', 'sal', 'sam', 'tyler', 'wanda', 'fred', 'ian'].map(n => `assets/char_${n}.webp`), CELLS = 4, CELL = 256, EDGE = 5;

  /** Draw a picture with its foot at x, y (pixels), so many pixels high. */
  function draw(ctx, name, x, y, high, flip = false) { if (!PICTURES[name]) return; c = ctx; c.save(); c.translate(x, y); c.scale(high / 100 * (flip ? -1 : 1), high / 100); thin = 1.3; PICTURES[name](); c.restore(); c = null; }

  /**
   * One sheet with everything that stands on a world's course: 16 squares of 256 px.
   * load(path) → an image that may still be on its way; people() draws those that have arrived. → { canvas, at: { name: square }, people }
   */
  function atlas(style, load) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = CELLS * CELL; const x = canvas.getContext('2d'), at = {}; let n = 0;
    for (const name of [style.trees[0][0], style.trees[1][0], style.rocks[0][0], style.bush, style.landmark]) { const cx = n % CELLS * CELL, cy = Math.floor(n / CELLS) * CELL; at[name] = n++; x.save(); x.beginPath(); x.rect(cx + 1, cy + 1, CELL - 2, CELL - 2); x.clip(); draw(x, name, cx + CELL / 2, cy + CELL - EDGE, CELL - EDGE * 2); x.restore(); }
    const first = n, images = CROWD.map(load), there = new Set();
    /** → true when somebody new has arrived */
    const people = () => { let more = false; images.forEach((im, i) => { if (there.has(i) || !im || !im.complete || !im.naturalWidth) return; const s = first + i, k = Math.min((CELL - EDGE * 2) / im.naturalHeight, (CELL - EDGE * 2) / im.naturalWidth), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, (s % CELLS + 0.5) * CELL - w / 2, (Math.floor(s / CELLS) + 1) * CELL - EDGE - h, w, h); there.add(i); more = true; }); return more; };
    people(); return { canvas, at, first, crowd: CROWD.length, people, there };
  }

  // ── the golfer, seen from behind the ball: standing on the left, the club comes back along the line ──
  const POSES = {      // hip, chest, head, hands, club head; units as above
    address: [-10, 44, 5, 69, 14, 86, 20, 40, 48, 1], away: [-10, 44, 4, 69, 14, 86, 11, 50, 25, 36], up: [-9, 45, 2, 70, 13, 86, -7, 74, -21, 105], top: [-8, 45, 1, 71, 13, 86, -12, 91, 15, 107],
    hit: [-4, 46, 5, 70, 13, 86, 21, 42, 48, 1], through: [-2, 47, 5, 72, 13, 87, 25, 57, 40, 52], over: [0, 48, 2, 74, 8, 90, 7, 82, -4, 101], finish: [1, 48, -1, 75, 4, 92, -10, 90, -38, 70],
    putt: [-10, 44, 8, 66, 20, 80, 24, 38, 42, 1], back: [-10, 44, 8, 66, 20, 80, 20, 37, 34, 6], push: [-9, 44, 8, 66, 20, 80, 27, 40, 48, 6],
  };
  const LINES = { swing: [['address', 0], ['away', 0.3], ['up', 0.72], ['top', 1]], strike: [['top', 0], ['up', 0.3], ['away', 0.62], ['hit', 1]], follow: [['hit', 0], ['through', 0.25], ['over', 0.6], ['finish', 1]], putt: [['putt', 0], ['back', 1]], stroke: [['back', 0], ['putt', 0.6], ['push', 1]] };
  function pose(line, k) {
    const steps = LINES[line]; k = Math.max(0, Math.min(1, k)); let i = 0; while (i < steps.length - 2 && k > steps[i + 1][1]) i++;
    const [a, ka] = steps[i], [b, kb] = steps[i + 1], f = Math.max(0, Math.min(1, (k - ka) / (kb - ka))); return POSES[a].map((v, j) => v + (POSES[b][j] - v) * f);
  }
  /** look: { color, accent, skin, hair }  line: swing, strike, follow, putt, stroke  k: 0 … 1 */
  function golfer(ctx, x, y, high, look, line, k, bob = 0) {
    const p = pose(line, k), [hx, hy, sx, sy, qx, qy, ax, ay, bx, by] = p, dip = bob * 0.8; c = ctx; c.save(); c.translate(x, y); c.scale(high / 100, high / 100);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(4, 0, 24, 4.5, 0, 0, TAU); c.fill();
    if (line === 'follow' && k < 0.75) { c.lineCap = 'round'; for (let i = 1; i < 9; i++) { const q = pose('follow', Math.max(0, k - i * 0.05)); c.strokeStyle = `rgba(255,255,255,${0.30 * (1 - i / 9)})`; c.lineWidth = 5 - i * 0.4; c.beginPath(); const r = pose('follow', Math.max(0, k - (i - 1) * 0.05)); c.moveTo(q[8], -q[9]); c.lineTo(r[8], -r[9]); c.stroke(); } }
    const club = () => { rod('#dfe7ef', 1.5, [ax, ay, bx, by], 0.9); const a = Math.atan2(by - ay, bx - ax); oval('#aeb9c6', bx + Math.cos(a) * 1.5, by + Math.sin(a) * 1.5 + 1, 4, 2.6, 1); }, behind = line === 'follow' && k > 0.45 || (line === 'swing' && k > 0.85) || (line === 'strike' && k < 0.12);
    if (behind) club();
    rod('#262c42', 9, [hx + 5, hy - 2, 10, 25, 6, 6]); oval('#f2f2f2', 10, 4, 7, 3.4);                                         // far leg
    rod('#323a57', 10, [hx, hy, 2, 22 - dip, -3, 4]); oval('#fff', 2, 2.4, 8, 3.8); rod('#d23', 1.2, [-4, 1.2, 9, 1.2], 0);                   // near leg
    rod(look.accent, 6.4, [sx + 3, sy + 2, (sx + ax) / 2 + 5, (sy + ay) / 2 - 2, ax, ay]);                                                     // far arm
    c.beginPath(); c.moveTo(hx - 9, -(hy - 5)); c.quadraticCurveTo(sx - 17, -(sy - 6), sx - 9, -(sy + 7)); c.quadraticCurveTo(sx + 3, -(sy + 11), sx + 9, -(sy + 2)); c.quadraticCurveTo(hx + 12, -(hy + 12), hx + 9, -(hy - 5)); c.closePath(); done(look.color); shade([hx - 8, hy - 4, sx - 13, sy - 6, sx - 8, sy + 5, sx - 6, sy - 4, hx - 1, hy - 4], 0.2); rod(look.accent, 2.6, [hx - 8, hy - 3, hx + 9, hy - 3], 0.7);
    rod(look.skin, 5, [sx + 4, sy + 6, qx - 1, qy - 7], 1); oval(look.hair, qx - 3, qy + 1, 9.6, 9.6); oval(look.skin, qx + 1.5, qy - 0.5, 8.6, 9); oval(look.hair, qx - 5, qy + 0.5, 5, 7, 0); oval(look.skin, qx - 1, qy - 2, 2, 2.6, 0.8);      // head, facing the ball
    if (line !== 'follow' || k < 0.6) { oval('#fff', qx + 6.4, qy + 0.6, 1.9, 2.5, 0.7); oval(INK, qx + 7, qy + 0.2, 0.9, 1.4, 0); }
    c.beginPath(); c.arc(qx - 1, -(qy + 2.4), 10, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); done(look.accent); rod(look.accent, 2.6, [qx + 7, qy + 3.6, qx + 15, qy + 2]); oval(look.color, qx - 1, qy + 12, 1.6, 1.4, 0.7);                   // cap
    const ex = (sx + ax) / 2 - (line === 'follow' ? -3 : 5), ey = (sy + ay) / 2 - 3; rod(look.color, 7.4, [sx - 2, sy + 2, ex, ey, ax - (ax - ex) * 0.2, ay - (ay - ey) * 0.2]); oval('#fff', ax, ay, 4, 4);                                  // near arm, glove
    if (!behind) club(); c.restore(); c = null;
  }

  /** The flag, its foot in the cup at x, y. */
  function flag(ctx, x, y, high, time, color = '#ff3b4e', lean = 1) {
    c = ctx; const w = high * 0.36, t = -high, wave = (k) => Math.sin(time * 6 + k * 4) * high * 0.03 * k; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(1.6, high * 0.05); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + t); c.stroke(); c.strokeStyle = '#ffe9a8'; c.lineWidth = Math.max(0.8, high * 0.026); c.stroke();
    c.beginPath(); c.moveTo(x, y + t); for (let i = 1; i <= 5; i++) c.lineTo(x + lean * w * i / 5, y + t + high * 0.02 * i + wave(i / 5)); for (let i = 5; i >= 0; i--) c.lineTo(x + lean * w * i / 5, y + t + high * (0.3 - 0.02 * i) + wave(i / 5)); c.closePath(); c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(0.7, high * 0.018); c.stroke(); c = null;
  }

  return { PICTURES, TOPS, MIRROR, CELLS, CELL, EDGE, draw, atlas, golfer, flag };
})();
