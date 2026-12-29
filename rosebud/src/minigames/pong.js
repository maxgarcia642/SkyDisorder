// SkyDisorder — Vastcart Vendor Defense: every complaint that comes in goes straight back.

function buildPong(ctx) {
  return openCabinet(ctx, { id: 'pong', most: 28, par: (s) => 3 + s * 2, how: 'Send every complaint back. Up and down, the mouse or a finger moves the paddle.' }, (g) => {
    const TOP = CAB.TOP + 4, LOW = CAB.H - 4, MID = (TOP + LOW) / 2, monitor = pickRandom(KAREN_NAMES), look = loadSprite('assets/vendor_pong_paddle.webp');
    const me = { y: MID, hit: 0, long: g.pick(60, 44, 36) }, them = { y: MID, hit: 0, miss: 0, long: 44 }, ball = { x: 155, y: MID, vx: 0, vy: 0, speed: 1 }, trail = []; let serve = 0.3, to = -1, returned = 0, past = 0;
    const inField = (y, pad) => clamp(y, TOP + pad.long / 2, LOW - pad.long / 2);
    /** Where on the paddle it was hit decides where it goes. */
    const bounce = (pad, dir) => { const a = clamp((ball.y - pad.y) / (pad.long / 2), -1, 1) * 0.95; ball.speed = Math.min(340, ball.speed * 1.07); ball.vx = dir * Math.cos(a) * ball.speed; ball.vy = Math.sin(a) * ball.speed; pad.hit = 1; };
    /** Never straight at the paddle that waits for it: standing still wins nothing. */
    const start = () => {
      const pad = to < 0 ? me : them, y0 = rand(TOP + 40, LOW - 40); let y = pad.y; while (Math.abs(y - pad.y) < pad.long) y = rand(TOP + 10, LOW - 10);
      const a = Math.atan2(y - y0, 140); Object.assign(ball, { x: 155, y: y0, speed: 155 * g.pace }); ball.vx = to * Math.cos(a) * ball.speed; ball.vy = Math.sin(a) * ball.speed; trail.length = 0;
    };
    const point = (mine) => {
      serve = 0.6; to = mine ? 1 : -1; g.spark(clamp(ball.x, 8, 302), ball.y, mine ? '#8df0b0' : '#ff8f86', 14, 130);
      if (mine) { past++; g.add(20, 262, ball.y); g.sound('good'); } else { g.add(-10, 40, ball.y); g.sound('bad'); g.shake(4); }
    };
    const fly = (h) => {
      ball.x += ball.vx * h; ball.y += ball.vy * h;
      if ((ball.y < TOP + 4 && ball.vy < 0) || (ball.y > LOW - 4 && ball.vy > 0)) { ball.vy = -ball.vy; g.sound('wall'); }
      if (ball.vx < 0 && ball.x < 17 && ball.x > 5 && Math.abs(ball.y - me.y) < me.long / 2 + 4) { bounce(me, 1); returned++; g.add(7, 40, me.y - 14); g.spark(18, ball.y, '#bff4ff', 6); g.sound('hit'); them.miss = rand(-32, 32); }
      else if (ball.vx > 0 && ball.x > 293 && ball.x < 305 && Math.abs(ball.y - them.y) < them.long / 2 + 4) { bounce(them, -1); g.sound('hit'); }
      else if (ball.x < -6) point(false); else if (ball.x > CAB.W + 6) point(true);
    };
    return {
      status: () => `${returned} sent back, ${past} got through`,
      step(dt) {
        const keys = (g.held.down ? 1 : 0) - (g.held.up ? 1 : 0); if (keys) { me.y += keys * 235 * dt; g.aim = null; } else if (g.aim) me.y += clamp(g.aim.y - me.y, -900 * dt, 900 * dt);
        me.y = inField(me.y, me); const most = 92 * g.pace * dt; them.y = inField(them.y + clamp((ball.vx > 0 ? ball.y + them.miss : MID) - them.y, -most, most), them);
        me.hit = Math.max(0, me.hit - dt * 5); them.hit = Math.max(0, them.hit - dt * 5);
        if (serve > 0) { if ((serve -= dt) <= 0) start(); return; }
        trail.push([ball.x, ball.y]); if (trail.length > 7) trail.shift();
        for (let left = dt; left > 0 && serve <= 0;) { const h = Math.min(left, 4 / ball.speed); left -= h; fly(h); }       // a few pixels at a time: a fast ball goes through nothing
      },
      draw() {
        rect(0, 0, CAB.W, CAB.H, '#0b1c2e'); X.fillStyle = 'rgba(191,244,255,.16)'; for (let y = TOP; y < LOW; y += 14) X.fillRect(154, y, 2, 7);
        trail.forEach(([x, y], i) => { X.globalAlpha = (i + 1) / trail.length * 0.35; X.fillStyle = '#bff4ff'; X.fillRect(x - 3, y - 3, 6, 6); }); X.globalAlpha = 1;
        rect(6 - me.hit * 3, me.y - me.long / 2, 8, me.long, me.hit > 0 ? '#fff' : '#4cc9f0', 3); rect(296 + them.hit * 3, them.y - them.long / 2, 8, them.long, them.hit > 0 ? '#fff' : '#ff8fc4', 3);
        cabPicture(look, 266, them.y - 9, 34, 18); small(monitor, 290, LOW - 8, 14, '#ff8fc4', 'right');
        if (serve <= 0) { X.fillStyle = '#fff'; X.beginPath(); X.arc(ball.x, ball.y, 4.5, 0, 7); X.fill(); }
      },
    };
  });
}
