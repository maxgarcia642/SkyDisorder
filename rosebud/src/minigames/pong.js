// 1. CUSTOMER SERVICE PONG
function buildPong(ctx) {
  const state = {
    ballX:150, ballY:100, vx:4.0, vy:3.0,
    playerY:80, aiY:80, paddleH:40,
    rallies:0, lives:3,
    karenSprite: loadSprite('assets/vendor_pong_paddle.webp'),
    karenName: KAREN_NAMES[Math.floor(Math.random()*KAREN_NAMES.length)],
    keys:{up:false,down:false}
  };
  const TIMER = 20000;
  return {
    id:'pong', label:MINIGAME_LABELS.pong, timerMs:TIMER,
    _elapsed:0, _score:0, _ended:false,
    update(dt) {
      this._elapsed += dt*1000;
      if (state.keys.up)   state.playerY -= 180*dt;
      if (state.keys.down) state.playerY += 180*dt;
      state.playerY = clamp(state.playerY, 0, 200-state.paddleH);
      const target = state.ballY - state.paddleH/2;
      state.aiY += (target - state.aiY) * 0.06;
      state.ballX += state.vx; state.ballY += state.vy;
      if (state.ballY < 0 || state.ballY > 196) state.vy *= -1;
      if (state.ballX < 14 && state.ballY > state.playerY && state.ballY < state.playerY+state.paddleH) {
        state.vx = Math.abs(state.vx)+0.1;
        state.rallies++; this._score = Math.min(100, state.rallies*8);
      }
      if (state.ballX > 286 && state.ballY > state.aiY && state.ballY < state.aiY+state.paddleH) {
        state.vx = -Math.abs(state.vx)-0.1;
      }
      if (state.ballX < 0 || state.ballX > 300) {
        state.lives--;
        state.ballX=150; state.ballY=100; state.vx=2.4*(Math.random()<.5?1:-1);
      }
      if (state.lives <= 0 || this._elapsed >= TIMER) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      ctx.save(); ctx.translate(x,y);
      ctx.fillStyle='#0a1a2a'; ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#fff';
      ctx.fillRect(2, state.playerY, 8, state.paddleH);
      ctx.fillRect(290, state.aiY, 8, state.paddleH);
      ctx.beginPath(); ctx.arc(state.ballX, state.ballY, 4, 0, 6.28); ctx.fill();
      drawSprite(state.karenSprite, 282, state.aiY-12, 24, 12);
      ctx.font='8px monospace'; ctx.fillText(state.karenName, 200, 12);
      ctx.font='10px monospace';
      ctx.fillText('Lives: '+state.lives, 4, 12);
      ctx.fillText('Rallies: '+state.rallies, 4, 24);
      drawCorporateTimer(ctx, 0, 0, w, this._elapsed, this.timerMs);
      ctx.restore();
    },
    handleInput(evt) {
      if (evt.type === 'keydown') {
        if (evt.key === 'ArrowUp')   state.keys.up = true;
        if (evt.key === 'ArrowDown') state.keys.down = true;
      } else if (evt.type === 'keyup') {
        if (evt.key === 'ArrowUp')   state.keys.up = false;
        if (evt.key === 'ArrowDown') state.keys.down = false;
      }
    },
    getPerformance() {
      const n = clamp(this._score/100, 0, 1);
      return { angleDeviation:lerp(15,-15,n), powerBoost:lerp(-0.15,0.20,n), chaosFactor:lerp(0.6,0.05,n) };
    },
    getScore() { return this._score; },
    isDone() { return this._ended; },
    cleanup() {}
  };
}
