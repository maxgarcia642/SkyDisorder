const CATCH_ITEMS_FLAVOR = [
  { name:'Meat', pts:10, glyph:'🍖', rarity:0.55 },
  { name:'Metal', pts:15, glyph:'🔩', rarity:0.25 },
  { name:'Biomass', pts:5, glyph:'🌱', rarity:0.20 }
];

// 3. NUGGET CATCHER
function buildCatch(ctx) {
  const state = {
    basketX: 150, items: [], spawn: 0,
    caught: 0, missed: 0, basketW: 60,
    droneSprite: loadSprite('assets/drone.webp'),
    nuggetSprite: loadSprite('assets/forgeharvest_yield.webp')
  };
  const TIMER = 10000;
  return {
    id: 'catch', label: MINIGAME_LABELS.catch, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      this._elapsed += dt * 1000;
      if (this._elapsed >= TIMER) this._ended = true;
      if (this._ended) return;

      state.spawn -= dt;
      if (state.spawn <= 0) {
        state.spawn = rand(0.3, 0.6);
        const bad = Math.random() < 0.2;
        const item = bad
          ? { name:'Hazard', glyph: Math.random() < 0.5 ? '💀' : '☢️', bad:true }
          : { ...CATCH_ITEMS_FLAVOR[Math.floor(Math.random() * CATCH_ITEMS_FLAVOR.length)], bad:false, sprite:'forgeharvest' };
        state.items.push({ x: rand(24, 276), y: -8, vy: rand(60, 100), item, bad });
      }

      for (const n of state.items) {
        n.y += n.vy * dt;
        if (n.y > 168 && n.y < 188 && Math.abs(n.x - state.basketX) < (state.basketW / 2 + 10)) {
          n.dead = true;
          if (n.bad) {
            state.missed += 2;
            this._score = Math.max(0, this._score - 20);
          } else {
            state.caught += 1;
            this._score = Math.min(100, this._score + n.item.pts);
          }
        } else if (n.y > 208) {
          n.dead = true;
          if (!n.bad) state.missed += 1;
        }
      }
      state.items = state.items.filter(n => !n.dead);
      if (state.missed >= 5) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      rect(x, y, w, h, '#503319');
      txt(this.label, x + w / 2, y + 16, 7, COL.yel, false);

      for (const n of state.items) {
        if (!n.bad && n.item.sprite === 'forgeharvest' && state.nuggetSprite.complete) {
          ctx.drawImage(state.nuggetSprite, x + n.x - 12, y + n.y - 12, 24, 24);
        } else {
          txt(n.item.glyph, x + n.x, y + n.y, 14, COL.white, false);
        }
      }

      if (state.droneSprite.complete) {
        ctx.drawImage(state.droneSprite, x + state.basketX - state.basketW / 2, y + 168, state.basketW, 20);
      } else {
        rect(x + state.basketX - state.basketW / 2, y + 172, state.basketW, 14, '#9a3412', 4, '#fff', 1);
        txt('🧺', x + state.basketX, y + 172, 10, COL.white, false);
      }

      txt(`${state.caught} caught / ${state.missed} missed`, x + w / 2, y + 196, 5, COL.cyan, false);
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended) return;
      if (evt.type === 'mousemove' || evt.type === 'mousedown') {
        const p = getMiniPointer(evt);
        if (!p) return;
        state.basketX = clamp(p.x, 30, 270);
      } else if (evt.type === 'keydown') {
        if (evt.key === 'ArrowLeft') state.basketX -= 24;
        if (evt.key === 'ArrowRight') state.basketX += 24;
        state.basketX = clamp(state.basketX, 30, 270);
      }
    },
    getPerformance() { return scoreToPerformance(this._score); },
    getScore() { return this._score; },
    isDone() { return this._ended; },
    cleanup() {}
  };
}
