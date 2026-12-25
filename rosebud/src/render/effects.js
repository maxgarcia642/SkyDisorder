// SkyDisorder — Particles and floating words, from pools that are used again.

class Pool {
  constructor(factory, reset, initial = 32) {
    this._free = []; this._factory = factory; this._reset = reset;
    for (let i = 0; i < initial; i++) this._free.push(factory());
  }
  acquire() { return this._free.length ? this._free.pop() : this._factory(); }
  release(obj) { this._reset(obj); this._free.push(obj); }
}
const particlePool = new Pool(
  () => ({ x:0, y:0, vx:0, vy:0, life:0, maxLife:1, size:2, color:'#fff', spin:0, rot:0, gravity:100, world:true, _dead:false }),
  (p) => { p._dead = false; p.life = 0; },
  128
);
const popupPool = new Pool(
  () => ({ text:'', x:0, y:0, vy:-28, life:0, maxLife:1.6, color:'#fff', size:14, world:true, _dead:false }),
  (p) => { p._dead = false; p.text=''; p.life=0; }
);

function spawnParticle(x, y, opts = {}) {
  const p = particlePool.acquire();
  Object.assign(p, opts);
  p.x = x; p.y = y;
  p.maxLife = opts.maxLife || 1.1;
  p.life = p.maxLife; // We'll count down since that's what the current system does
  p.rot = opts.rot || rand(0, Math.PI * 2);
  p.spin = opts.spin || rand(-8, 8);
  p.gravity = opts.gravity || rand(90, 180);
  p.world = opts.world !== undefined ? opts.world : true;
  st.particles.push(p);
}

function spawnPopup(text, x, y, opts = {}) {
  const p = popupPool.acquire();
  p.text = text; p.x = x; p.y = y;
  p.maxLife = opts.life || 1.6;
  p.life = p.maxLife;
  p.color = opts.color || COL.white;
  p.size = opts.size || 14;
  p.world = opts.world !== undefined ? opts.world : true;
  p.vy = opts.vy || -28;
  st.popups.push(p);
}

/** Words that float up. On the course, with LARGE TEXT, and whenever there is more to say than fits, they go into the band instead. */
function addPopup(text, x, y, color = COL.white, size = 14, life = 1.6, world = true) {
  if (BAND.caught || st.screen === 'playing' || large() || text.length > 30) { sayLine(text, color); return; }
  spawnPopup(text, x, y, { color, size, life, world });
}
function clearPopups() { while (st.popups.length) popupPool.release(st.popups.pop()); }

function addBurst(x, y, color = COL.yel, count = 16, speed = 140, world = true) {
  if (st.settings.calm) count = count >> 1;
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2);
    spawnParticle(x, y, {
      vx: Math.cos(a) * rand(speed * 0.4, speed),
      vy: Math.sin(a) * rand(speed * 0.4, speed),
      maxLife: rand(0.4, 1.1),
      size: rand(2, 6),
      color,
      world
    });
  }
}

function updateFx(dt) {
  // Update popups
  for (let i = st.popups.length - 1; i >= 0; i--) {
    const p = st.popups[i];
    p.life -= dt;
    p.y += p.vy * dt;
    if (p.life <= 0) {
      popupPool.release(st.popups.splice(i, 1)[0]);
    }
  }

  // Update particles
  for (let i = st.particles.length - 1; i >= 0; i--) {
    const p = st.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.rot += p.spin * dt;
    if (p.life <= 0) {
      particlePool.release(st.particles.splice(i, 1)[0]);
    }
  }

  if (st.shake > 0) st.shake *= Math.exp(-dt * 5);
  if (st.shake < 0.15) st.shake = 0;
}

function drawFx() {
  X.save();
  for (const p of st.particles) {
    X.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    X.translate(p.x, p.y);
    X.rotate(p.rot);
    X.fillStyle = p.color;
    X.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
    X.rotate(-p.rot);
    X.translate(-p.x, -p.y);
  }
  X.restore();

  for (const p of st.popups) {
    X.save();
    X.globalAlpha = clamp(p.life / Math.min(0.45, p.maxLife), 0, 1);
    txt(p.text, p.x, p.y, p.size, p.color, true);
    X.restore();
  }
}

