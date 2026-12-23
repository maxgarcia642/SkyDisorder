const FLAPPY_HAZARDS = [
  'COMMITTEE','THE BARON','LADY SYNERGY','MAGISTRATE',
  'LOCAL TEA','GOODWIFE','THE ALGORITHM','SIR WASTREL'
];

// 4. DRONE FLAPPY
function buildFlappy(ctx) {
  const state = {
    y: 100, vy: 0, x: 60, pipes: [], spawn: 0,
    passed: 0, hit: false,
    droneSprite: loadSprite('assets/drone.webp')
  };
  const TIMER = 15000;
  // seed initial pipes
  for (let i = 0; i < 3; i++) {
    const hazard = FLAPPY_HAZARDS[Math.floor(Math.random() * FLAPPY_HAZARDS.length)];
    state.pipes.push({ x: 200 + i * 85, gapY: rand(50, 140), gapH: 58, scored: false, hazard });
  }

  return {
    id: 'flappy', label: MINIGAME_LABELS.flappy, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      this._elapsed += dt * 1000;
      if (this._elapsed >= TIMER) this._ended = true;
      if (this._ended) return;

      // gravity
      state.vy += 380 * dt;
      state.y += state.vy * dt;
      if (state.y < 10) { state.y = 10; state.vy = 0; }
      if (state.y > 195) { 
        state.y = 195; 
        this._ended = true; 
        state.hit = true; 
      }
      
      // pipes
      for (const p of state.pipes) {
        p.x -= 90 * dt;
        if (!p.scored && p.x < state.x) {
          p.scored = true;
          state.passed += 1;
          this._score = Math.min(100, this._score + 25);
        }
        // collision (drone is ~14x14)
        if (Math.abs(p.x - state.x) < 16) {
          if (state.y < p.gapY || state.y > p.gapY + p.gapH) { 
            state.hit = true; 
            this._score = Math.max(0, this._score - 50);
            this._ended = true; 
          }
        }
      }
      state.pipes = state.pipes.filter(p => p.x > -30);
      
      // spawn new
      if (state.pipes.length < 3) {
        const lastX = state.pipes.length ? Math.max(...state.pipes.map(p => p.x)) : 200;
        const hazard = FLAPPY_HAZARDS[Math.floor(Math.random() * FLAPPY_HAZARDS.length)];
        state.pipes.push({ x: lastX + rand(90, 120), gapY: rand(40, 140), gapH: Math.max(42, 60 - state.passed * 1.5), scored: false, hazard });
      }
    },
    render(ctx, x, y, w, h) {
      const bg = ctx.createLinearGradient(x, y, x, y + h);
      bg.addColorStop(0, '#87CEEB'); bg.addColorStop(1, '#dbeafe');
      rect(x, y, w, h, bg);
      txt(this.label, x + w / 2, y + 12, 6, '#111', false);
      
      // pipes
      for (const p of state.pipes) {
        rect(x + p.x - 14, y + 20, 28, p.gapY - 20, '#2d8a4e', 2, '#14532d', 1);
        rect(x + p.x - 14, y + p.gapY + p.gapH, 28, h - p.gapY - p.gapH, '#2d8a4e', 2, '#14532d', 1);
        
        // Render hazard text vertically on the bottom pipe
        ctx.save();
        ctx.translate(x + p.x, y + p.gapY + p.gapH + 10);
        ctx.rotate(-Math.PI/2);
        txt(p.hazard, -20, 4, 6, '#fff', false);
        ctx.restore();
      }
      
      // drone
      if (state.droneSprite.complete) {
        ctx.drawImage(state.droneSprite, x + state.x - 12, y + state.y - 8, 24, 16);
      } else {
        txt('🛸', x + state.x, y + state.y, 14, COL.white, false);
      }
      
      // ground
      rect(x, y + h - 10, w, 10, '#14532d');
      
      if (state.hit) {
        txt('CRASH!', x + w / 2, y + h / 2, 10, COL.red, false);
      } else {
        txt(`${state.passed} gaps cleared`, x + w / 2, y + 196, 5, '#111', false);
      }
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended) return;
      if (evt.type === 'mousedown') {
        state.vy = -160;
      } else if (evt.type === 'keydown') {
        if (evt.key === ' ' || evt.key === 'ArrowUp' || evt.key === 'Enter') {
          state.vy = -160;
        }
      }
    },
    getPerformance() { return scoreToPerformance(this._score); },
    getScore() { return this._score; },
    isDone() { return this._ended; }
  };
}
