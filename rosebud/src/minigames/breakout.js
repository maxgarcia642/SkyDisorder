const KPI_BRICKS = [
  'Form 2B','Audit','Summons','Penalty','Writ',
  'Decree','Statute','Clause','Sub-Rule','Bylaw',
  'Code','Section','Article','Provision','Mandate',
  'Ruling','Edict','Injunction','Ordinance','Charter'
];

// 2. KPI BREAKOUT
function buildBreakout(ctx) {
  const bricks = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    bricks.push({ x: 4+c*36, y: 20+r*14, w: 34, h: 12, alive: true,
                  label: KPI_BRICKS[(r*8+c) % KPI_BRICKS.length] });
  }
  const state = { ballX:150, ballY:150, vx:3.5, vy:-4.0, paddleX:130, paddleW:50, broken:0 };
  const TIMER = 25000;
  return {
    id:'breakout', label:MINIGAME_LABELS.breakout, timerMs:TIMER,
    _elapsed:0, _score:0, _ended:false,
    update(dt) {
      this._elapsed += dt*1000;
      state.ballX += state.vx; state.ballY += state.vy;
      if (state.ballX < 4 || state.ballX > 296) state.vx *= -1;
      if (state.ballY < 4) state.vy *= -1;
      if (state.ballY > 180 && state.ballX > state.paddleX && state.ballX < state.paddleX+state.paddleW) {
        state.vy = -Math.abs(state.vy);
        const hit = (state.ballX - state.paddleX) / state.paddleW;
        state.vx = (hit - 0.5) * 5;
      }
      bricks.forEach(b => {
        if (!b.alive) return;
        if (state.ballX > b.x && state.ballX < b.x+b.w && state.ballY > b.y && state.ballY < b.y+b.h) {
          b.alive = false; state.broken++; state.vy *= -1;
          this._score = Math.min(100, state.broken * 4);
        }
      });
      if (state.ballY > 200 || this._elapsed >= TIMER || state.broken === 32) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      ctx.save(); ctx.translate(x,y);
      ctx.fillStyle='#1a0a2a'; ctx.fillRect(0,0,w,h);
      bricks.forEach(b => {
        if (!b.alive) return;
        ctx.fillStyle='#3a8'; ctx.fillRect(b.x, b.y, b.w-2, b.h-2);
        ctx.fillStyle='#fff'; ctx.font='7px monospace';
        ctx.fillText(b.label, b.x+2, b.y+8);
      });
      ctx.fillStyle='#ff0'; ctx.fillRect(state.paddleX, 188, state.paddleW, 6);
      ctx.beginPath(); ctx.arc(state.ballX, state.ballY, 3, 0, 6.28); ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='10px monospace';
      ctx.fillText('KPIs: '+state.broken+'/32', 4, 12);
      drawCorporateTimer(ctx, 0, 0, w, this._elapsed, this.timerMs);
      ctx.restore();
    },
    handleInput(evt) {
      if (evt.type === 'keydown') {
        if (evt.key === 'ArrowLeft')  state.paddleX = Math.max(0, state.paddleX-16);
        if (evt.key === 'ArrowRight') state.paddleX = Math.min(250, state.paddleX+16);
      }
    },
    getPerformance() {
      const n = clamp(this._score/100, 0, 1);
      return { angleDeviation:lerp(20,-10,n), powerBoost:lerp(-0.20,0.25,n), chaosFactor:lerp(0.7,0.10,n) };
    },
    getScore() { return this._score; },
    isDone() { return this._ended; },
    cleanup() {}
  };
}
