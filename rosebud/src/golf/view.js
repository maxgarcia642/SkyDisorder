/**
 * SkyDisorder golf — the view down the hole, in plain WebGL (no library).
 *
 * The ground is one mesh with the texture GolfMap painted; trees, rocks and spectators are flat pictures that turn to
 * the camera; the sky is a wide picture. The result is copied into the game's own 2D canvas, and the ball, the golfer
 * and all text are drawn over it there, at the places project() gives. Without WebGL create() returns null and the
 * game shows the hole from above instead.
 */
const GolfView = (() => {
  const HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const SKY_V = 'attribute vec2 p; varying vec2 q; void main() { q = p; gl_Position = vec4(p, 1., 1.); }';
  const SKY_F = HEAD + `varying vec2 q; uniform sampler2D pic; uniform vec4 look; uniform vec3 fog;                 // look: yaw, pitch, tan(half width), tan(half height)
    void main() { float yaw = look.x + atan(q.x * look.z), up = look.y + atan(q.y * look.w); vec3 c = texture2D(pic, vec2(yaw / 3.14159265 + .25, clamp(up / .47, .004, .996))).rgb; gl_FragColor = vec4(mix(c, fog, up < 0. ? 1. : exp(-up * 26.)), 1.); }`;
  const LAND_V = `attribute vec3 p; attribute vec2 g; uniform mat4 m; uniform vec4 box; uniform vec3 eye; varying vec2 uv, hill; varying vec3 at; varying float far;
    void main() { gl_Position = m * vec4(p, 1.); uv = (p.xy - box.xy) * box.zw; at = p; far = distance(p, eye); hill = g; }`;
  const LAND_F = HEAD + `varying vec2 uv, hill; varying vec3 at; varying float far; uniform sampler2D ground, close, near, kind, grain, ripple; uniform vec4 closeBox, nearBox; uniform vec3 fog, sunny, sky, eye, wild; uniform float time, night, thick;
    float dots(vec2 v) { return texture2D(grain, v).r * 2. - 1.; }
    void main() {
      vec3 c = texture2D(ground, uv).rgb, k = texture2D(kind, uv).rgb; vec2 n = (at.xy - nearBox.xy) * nearBox.zw, e = min(n, 1. - n), o = max(-uv, uv - 1.);
      if (e.x > 0. && e.y > 0.) c = mix(c, texture2D(near, n).rgb, smoothstep(0., .12, min(e.x, e.y)));
      n = (at.xy - closeBox.xy) * closeBox.zw; e = min(n, 1. - n);
      if (e.x > 0. && e.y > 0.) c = mix(c, texture2D(close, n).rgb, smoothstep(0., .06, min(e.x, e.y)));
      c = mix(c, wild, smoothstep(-.012, .004, max(o.x, o.y))) * (1. + .12 * dots(at.xy * .009));                                                 // past the edge of the map
      float wet = smoothstep(.45, .55, k.r), fine = 1. - smoothstep(6., 46., far), mid = 1. - smoothstep(40., 170., far);
      c *= 1. + (1. - wet) * (dots(at.xy * .41) * .22 * fine + dots(at.yx * .083) * .16 * mid) * mix(1., .45, k.b);                             // blades of grass up close
      vec3 up = normalize(vec3(-hill * 1.7, 1.)), sun = normalize(vec3(-.55, -.62, .8)); float light = clamp(.42 + .58 * dot(up, sun) / sun.z, .35, 1.4);
      c *= mix(vec3(light), vec3(light) * sunny, .5) * mix(1., .8, night);
      if (wet > 0.) {
        vec2 w = at.xy * .021; float a = texture2D(ripple, w + vec2(time * .010, time * .006)).r, b = texture2D(ripple, w.yx * 1.7 - vec2(time * .013, -time * .008)).r, wave = a + b - 1.; vec3 v = normalize(eye - at); float gleam = pow(1. - clamp(v.z, 0., 1.), 3.), calm = 1. - .75 * smoothstep(50., 260., far);
        vec3 pool = mix(c * (1. + wave * .5), sky, gleam * .22); pool += sunny * ((1. - smoothstep(.0, .055, abs(wave))) * .30 + smoothstep(.34, .46, wave) * .35) * calm; c = mix(c, pool, wet);
      }
      float mist = 1. - exp(-pow(far * thick, 2.)); gl_FragColor = vec4(mix(c, fog, clamp(mist, 0., .96)), 1.);
    }`;
  const CARD_V = `attribute vec3 p; attribute vec4 s; attribute vec2 t; uniform mat4 m; uniform vec3 right, eye; uniform float time, cheer; varying vec2 uv; varying float far, tone;      // s: corner x, corner y, size, kind (0 tree, 1 person)
    void main() {
      float size = s.z, up = s.y; vec3 v = p + right * (s.x * size + (1. - s.w) * up * up * size * .012 * sin(time * 1.4 + p.x * .7 + p.y)); v.z += up * size;
      if (s.w > .5) { float hop = abs(sin(time * (7. + fract(p.x) * 3.) + p.x * 5.)); v.z += hop * .5 * cheer; }
      gl_Position = m * vec4(v, 1.); uv = t; far = distance(p.xy, eye.xy); tone = .86 + .14 * up;
    }`;
  const CARD_F = HEAD + `varying vec2 uv; varying float far, tone; uniform sampler2D pic; uniform vec3 fog, sunny; uniform float night, thick;
    void main() { vec4 c = texture2D(pic, uv); float a = c.a * smoothstep(2.6, 7., far); if (a < .06) discard; vec3 rgb = c.rgb / max(c.a, .001) * tone * mix(vec3(1.), sunny, .35) * mix(1., .9, night); float mist = 1. - exp(-pow(far * thick, 2.)); gl_FragColor = vec4(mix(rgb, fog, clamp(mist, 0., .9)) * a, a); }`;

  const rgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
  /** How far down the horizon is in each background picture. */
  const HORIZON = { 'assets/course-bg-1-2.webp': 0.56, 'assets/course-bg-1.webp': 0.5, 'assets/course-bg-2-2.webp': 0.5, 'assets/course-bg-2.webp': 0.62, 'assets/course-bg-3-2.webp': 0.6, 'assets/course-bg-3.webp': 0.5, 'assets/course-background.webp': 0.5 };

  function create({ load, small = false } = {}) {
    const canvas = document.createElement('canvas'); let gl = null;
    try { gl = canvas.getContext('webgl', { alpha: false, antialias: !small, depth: true, stencil: false, powerPreference: 'high-performance' }); } catch { /* none, then */ }
    if (!gl) return null;
    const self = { canvas, gl, ready: false, lost: false, hole: null, scale: 1, cheer: 0, camera: { x: 0, y: -7, z: 3, yaw: 0, pitch: -0.1, fov: 0.8 }, wide: 1, high: 1 };
    let sky, land, card, quad, buffers = [], tex = {}, count = 0, cards = null, sheet = null, skyPic = null, skyDone = false, mat = new Float32Array(16), right = [1, 0, 0];

    /** Start a shader program. The driver may take its time with it: nobody asks how it went before built() is true. */
    let later = null;
    function program(v, f) {
      const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); return s; }); gl.linkProgram(p); return { p, parts };
    }
    const built = () => !later || gl.isContextLost() || [sky, land, card].every(q => !q.parts || gl.getProgramParameter(q.p, later.COMPLETION_STATUS_KHR));
    /** Look up, once, where a program wants its numbers. */
    function wire(q) {
      const { p, parts } = q; if (!parts) return; q.parts = null;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('golf view: ' + parts.map(s => gl.getShaderInfoLog(s)).concat(gl.getProgramInfoLog(p)).join(' '));
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(p, i); q[name] = gl.getUniformLocation(p, name); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const { name } = gl.getActiveAttrib(p, i); q['a_' + name] = gl.getAttribLocation(p, name); }
    }
    function buffer(kind, data, use = gl.STATIC_DRAW) { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, use); return b; }
    const sharp = () => { const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(small ? 4 : 12, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); };
    /** Sizes must be powers of two: WebGL 1 makes no smaller copies of anything else. */
    function texture(name, source, { repeat = false, across = false, soft = true, alpha = false } = {}) {
      const t = tex[name] || (tex[name] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, alpha);
      const f = alpha ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat || across ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (soft) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); sharp(); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    function setup() {
      later = gl.getExtension('KHR_parallel_shader_compile');
      sky = program(SKY_V, SKY_F); land = program(LAND_V, LAND_F); card = program(CARD_V, CARD_F); quad = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); tex = {};
      const g = document.createElement('canvas'); g.width = g.height = 256; const x = g.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); x.drawImage(GolfMap.grass(), 0, 0); texture('grain', g, { repeat: true }); texture('ripple', ripples(), { repeat: true });
    }

    /** A soft tile for the water: two copies sliding over each other make the bright lines wander. */
    function ripples() {
      const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), img = x.createImageData(n, n), rnd = GolfCourse.dice(11), v = new Float32Array(n * n), ease = (k) => k * k * (3 - 2 * k);
      for (const [cells, much] of [[5, 0.62], [11, 0.38]]) { const g = Float32Array.from({ length: cells * cells }, rnd); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * cells, w = j / n * cells, a = u | 0, b = w | 0, f = ease(u - a), h = ease(w - b), a1 = (a + 1) % cells, b1 = (b + 1) % cells; v[j * n + i] += much * ((g[b * cells + a] * (1 - f) + g[b * cells + a1] * f) * (1 - h) + (g[b1 * cells + a] * (1 - f) + g[b1 * cells + a1] * f) * h); } }
      for (let i = 0; i < v.length; i++) { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = Math.max(0, Math.min(255, (v[i] - 0.5) * 420 + 128)); img.data[i * 4 + 3] = 255; } x.putImageData(img, 0, 0); return c;
    }

    /** The sky picture four times around, every second one mirrored so that the seams match; plain colours until it has loaded. */
    function paintSky() {
      const { hole } = self, c = document.createElement('canvas'), path = hole.style.sky; c.width = 1024; c.height = 256; const x = c.getContext('2d'), colors = hole.skyColors || ['#4a90e2', hole.style.fog], g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1]); x.fillStyle = g; x.fillRect(0, 0, 1024, 256);
      skyPic = load ? load(path) : null; skyDone = !!(skyPic && skyPic.complete && skyPic.naturalWidth);
      if (skyDone) { const h = skyPic.naturalHeight * (HORIZON[path] || 0.5); x.drawImage(skyPic, 0, 0, skyPic.naturalWidth, h, 0, 0, 512, 256); x.save(); x.translate(1024, 0); x.scale(-1, 1); x.drawImage(skyPic, 0, 0, skyPic.naturalWidth, h, 0, 0, 512, 256); x.restore(); }
      texture('sky', c, { across: true, soft: false });
    }

    /** Paint the ground around the ball once more, sharp: that is what most of the screen shows before a shot. */
    self.focus = (x, y, yaw = 0) => {
      if (!self.hole || self.lost) return; const size = 44, cx = x + Math.sin(yaw) * 15, cy = y + Math.cos(yaw) * 15; if (self.near && Math.hypot(cx - self.near.x - size / 2, cy - self.near.y - size / 2) < 3) return;
      self.near = { x: cx - size / 2, y: cy - size / 2, w: size, h: size }; texture('near', GolfMap.paint(self.hole, self.near, small ? 512 : 1024, small ? 512 : 1024));
    };

    /** Put a hole into the view, in one go. hole.skyColors: two colours for the sky until its picture is there. */
    self.show = (hole) => { self.hole = hole; self.ready = false; if (!self.lost) for (const piece of self.pieces(hole)) piece(true); };
    /** The same as a list of jobs for whoever wants to draw a frame between them. To be done in this order; one that says false has to be asked again. */
    self.pieces = (hole) => {
      const most = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 1024, small ? 1024 : 2048), box = GolfMap.whole(hole), n = hole.green, size = Math.max(n.rx, n.ry) * 2 + 34, close = { x: n.x - size / 2, y: n.y - size / 2, w: size, h: size };
      return [
        (now) => { if (!now && !built()) return false; for (const q of [sky, land, card]) wire(q); return true; },
        () => { self.hole = hole; self.ready = false; self.box = box; self.close = close; self.near = null; relief(hole); }, () => texture('ground', GolfMap.paint(hole, box, most / 2, most)), () => texture('close', GolfMap.paint(hole, close, most / 2, most / 2)),
        () => { texture('kind', GolfMap.kinds(hole, box, 512, 1024)); paintSky(); }, () => self.focus(0, 1), () => { stand(hole); self.ready = true; },
      ];
    };
    /** The ground as triangles. */
    function relief(hole) {
      for (const b of buffers) gl.deleteBuffer(b); buffers = [];
      const { x0, y0, cols, rows, cell, H, GX, GY } = hole.grid, C = cols + 4, R = rows + 4, far = GolfCourse.noise(GolfCourse.dice(hole.world * 77 + hole.number)), v = new Float32Array(C * R * 5), idx = new Uint16Array((C - 1) * (R - 1) * 6);
      for (let j = 0, o = 0; j < R; j++) for (let i = 0; i < C; i++) {                                                     // two rings around the map: hills behind it, then far out and down into the haze
        const a = Math.max(0, Math.min(cols - 1, i - 2)), b = Math.max(0, Math.min(rows - 1, j - 2)), k = b * cols + a, ex = [-900, -95][i] || [95, 900][i - C + 2] || 0, ey = [-900, -95][j] || [95, 900][j - R + 2] || 0, ring = Math.max(Math.abs(ex), Math.abs(ey)), x = x0 + a * cell + ex, y = y0 + b * cell + ey;
        v[o++] = x; v[o++] = y; v[o++] = ring > 100 ? H[k] - 14 : ring ? H[k] + 7 + 6 * far(x / 70, y / 70) : H[k]; v[o++] = ring ? 0.1 * far(y / 40, x / 40) : GX[k]; v[o++] = ring ? 0 : GY[k];
      }
      for (let j = 0, o = 0; j < R - 1; j++) for (let i = 0; i < C - 1; i++) { const k = j * C + i; idx[o++] = k; idx[o++] = k + 1; idx[o++] = k + C; idx[o++] = k + 1; idx[o++] = k + C + 1; idx[o++] = k + C; }
      count = idx.length; buffers.push(self.landV = buffer(gl.ARRAY_BUFFER, v), self.landI = buffer(gl.ELEMENT_ARRAY_BUFFER, idx));
    }
    /** Everything that stands on it: trees, whatever this world has instead of trees, and people. */
    function stand(hole) {
      sheet = GolfArt.atlas(hole.style, load || (() => null)); texture('cards', sheet.canvas, { alpha: true });
      const all = hole.scenery.concat(hole.trees).map(t => ({ ...t, cell: sheet.at[t.art], size: t.h, person: 0, flip: t.flip && GolfArt.MIRROR.has(t.art) })).concat(hole.crowd.map(p => ({ ...p, cell: sheet.first + p.who % sheet.crowd, size: 1.9, person: 1, flip: p.who % 2 === 0 }))), d = new Float32Array(all.length * 4 * 9), pad = GolfArt.EDGE / 1024;
      all.forEach((t, i) => { for (let k = 0; k < 4; k++) { const cx = k & 1, cy = k >> 1, u = (t.cell % 4) / 4 + pad + (t.flip ? 1 - cx : cx) * (0.25 - 2 * pad), w = 1 - (Math.floor(t.cell / 4) + 1) / 4 + pad + cy * (0.25 - 2 * pad); d.set([t.x, t.y, t.z, cx - 0.5, cy, t.size, t.person, u, w], (i * 4 + k) * 9); } });
      cards = { list: all, order: all.map((_, i) => i), far: new Float32Array(all.length), idx: new Uint16Array(all.length * 6), v: buffer(gl.ARRAY_BUFFER, d), i: gl.createBuffer(), x: 1e9, y: 0, yaw: 9 }; buffers.push(cards.v, cards.i);
    }

    // ── the camera ───────────────────────────────────────────────────────────────────────────
    let cam = { sy: 0, cy: 1, sp: 0, cp: 1, f: 1 };
    function aim(w, h) {
      const { x, y, z, yaw, pitch, fov } = self.camera, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch), t = Math.tan(fov / 2), a = w / h, near = 0.4, away = 1500;
      cam = { x, y, z, sy, cy, sp, cp, t, a, w, h, f: h / 2 / t }; right = [cy, -sy, 0];
      const r = [cy, -sy, 0], u = [-sy * sp, -cy * sp, cp], f = [sy * cp, cy * cp, sp], dot = (q) => -(q[0] * x + q[1] * y + q[2] * z), A = 1 / (t * a), B = 1 / t, Q = -(away + near) / (away - near), S = -2 * away * near / (away - near);
      mat.set([A * r[0], B * u[0], -Q * f[0], f[0], A * r[1], B * u[1], -Q * f[1], f[1], A * r[2], B * u[2], -Q * f[2], f[2], A * dot(r), B * dot(u), -Q * dot(f) + S, dot(f)]);
    }
    /** Where a point of the hole is on the screen. → { x, y, k: pixels a metre there, d: metres away } or null behind the camera */
    self.project = (x, y, z, out = {}) => {
      const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, d = (dx * cam.sy + dy * cam.cy) * cam.cp + dz * cam.sp; if (d < 0.3) return null;
      const k = cam.f / d; out.x = cam.w / 2 + (dx * cam.cy - dy * cam.sy) * k; out.y = cam.h / 2 - ((-dx * cam.sy - dy * cam.cy) * cam.sp + dz * cam.cp) * k; out.k = k; out.d = d; return out;
    };
    /** The spot on the ground under a point of the screen, or null. */
    self.ground = (sx, sy) => {
      if (!self.hole) return null; const u = (sx - cam.w / 2) / cam.f, v = (cam.h / 2 - sy) / cam.f, dx = cam.sy * cam.cp + u * cam.cy - v * cam.sy * cam.sp, dy = cam.cy * cam.cp - u * cam.sy - v * cam.cy * cam.sp, dz = cam.sp + v * cam.cp; let last = 0;
      for (let d = 2; d < 620; d *= 1.045) { const x = cam.x + dx * d, y = cam.y + dy * d; if (cam.z + dz * d < self.hole.heightAt(x, y)) { let lo = last, hi = d; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (cam.z + dz * m < self.hole.heightAt(cam.x + dx * m, cam.y + dy * m)) hi = m; else lo = m; } return { x: cam.x + dx * hi, y: cam.y + dy * hi }; } last = d; }
      return null;
    };
    /** Is there a hill between the camera and this point? */
    self.hidden = (x, y, z) => { if (!self.hole) return false; for (let i = 1; i < 18; i++) { const k = i / 18; if (self.hole.heightAt(cam.x + (x - cam.x) * k, cam.y + (y - cam.y) * k) > cam.z + (z - cam.z) * k + 0.12) return true; } return false; };

    /** Nearest last: they are half transparent at their edges. */
    function sort() {
      const { x, y, yaw } = self.camera; if (Math.abs(x - cards.x) + Math.abs(y - cards.y) < 1 && Math.abs(yaw - cards.yaw) < 0.03) return; Object.assign(cards, { x, y, yaw });
      const { list, order, far, idx } = cards, sy = Math.sin(yaw), cy = Math.cos(yaw); list.forEach((t, i) => { far[i] = (t.x - x) * sy + (t.y - y) * cy; }); order.sort((a, b) => far[b] - far[a]);
      let o = 0; for (const i of order) { if (far[i] < 0) continue; const k = i * 4; idx[o++] = k; idx[o++] = k + 1; idx[o++] = k + 2; idx[o++] = k + 1; idx[o++] = k + 3; idx[o++] = k + 2; } cards.count = o;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cards.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.DYNAMIC_DRAW);
    }
    const use = (unit, name, where) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.uniform1i(where, unit); };
    const only = (n) => { for (let i = 0; i < 3; i++) if (i < n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i); };                // one left on without a buffer stops all drawing
    const point = (where, n, stride, at) => { if (where === undefined || where < 0) return; gl.vertexAttribPointer(where, n, gl.FLOAT, false, stride * 4, at * 4); };

    /** Draw a frame of w × h game pixels; the picture itself is `scale` times that. Copy self.canvas afterwards, in the same turn. */
    self.render = (w, h, time) => {
      aim(w, h); if (!self.ready || self.lost) return false; const pw = Math.max(64, Math.round(w * self.scale)), ph = Math.max(48, Math.round(h * self.scale)); if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      const { style, night } = self.hole, fog = rgb(style.fog), sunny = rgb(style.sun), thick = night ? 0.0021 : 0.0017;
      if (!skyDone && skyPic && skyPic.complete && skyPic.naturalWidth) paintSky(); if (sheet.there.size < sheet.crowd && sheet.people()) texture('cards', sheet.canvas, { alpha: true });
      gl.viewport(0, 0, pw, ph); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);

      gl.useProgram(sky.p); only(1); gl.bindBuffer(gl.ARRAY_BUFFER, quad); point(sky.a_p, 2, 2, 0); use(0, 'sky', sky.pic); gl.uniform4f(sky.look, cam.yaw ?? self.camera.yaw, self.camera.pitch, cam.t * cam.a, cam.t); gl.uniform3fv(sky.fog, fog); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.DEPTH_TEST); gl.useProgram(land.p); only(2); gl.bindBuffer(gl.ARRAY_BUFFER, self.landV); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, self.landI); point(land.a_p, 3, 5, 0); point(land.a_g, 2, 5, 3);
      use(0, 'ground', land.ground); use(1, 'close', land.close); use(2, 'kind', land.kind); use(3, 'grain', land.grain); use(4, 'near', land.near); use(5, 'ripple', land.ripple); const { box, close, near } = self;
      gl.uniformMatrix4fv(land.m, false, mat); gl.uniform4f(land.box, box.x, box.y, 1 / box.w, 1 / box.h); gl.uniform4f(land.closeBox, close.x, close.y, 1 / close.w, 1 / close.h); gl.uniform4f(land.nearBox, near.x, near.y, 1 / near.w, 1 / near.h); gl.uniform3fv(land.wild, rgb(style.rough[1]).map(v => v * 0.72)); gl.uniform3f(land.eye, cam.x, cam.y, cam.z); gl.uniform3fv(land.fog, fog); gl.uniform3fv(land.sunny, sunny); gl.uniform3fv(land.sky, fog); gl.uniform1f(land.time, time); gl.uniform1f(land.night, night ? 1 : 0); gl.uniform1f(land.thick, thick);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);

      sort(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(card.p); only(3); gl.bindBuffer(gl.ARRAY_BUFFER, cards.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cards.i); point(card.a_p, 3, 9, 0); point(card.a_s, 4, 9, 3); point(card.a_t, 2, 9, 7);
      use(0, 'cards', card.pic); gl.uniformMatrix4fv(card.m, false, mat); gl.uniform3fv(card.right, right); gl.uniform3f(card.eye, cam.x, cam.y, cam.z); gl.uniform1f(card.time, time); gl.uniform1f(card.cheer, self.cheer); gl.uniform3fv(card.fog, fog); gl.uniform3fv(card.sunny, sunny); gl.uniform1f(card.night, night ? 1 : 0); gl.uniform1f(card.thick, thick);
      gl.drawElements(gl.TRIANGLES, cards.count, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); return true;
    };
    /** Only the camera, no picture: for the view from above when WebGL is gone. */
    self.look = aim;

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); self.lost = true; self.ready = false; });
    canvas.addEventListener('webglcontextrestored', () => { self.lost = false; try { setup(); buffers = []; if (self.hole) self.show(self.hole); } catch { self.lost = true; } });
    try { setup(); } catch (e) { console.warn(e.message); return null; }
    return self;
  }
  return { create };
})();
