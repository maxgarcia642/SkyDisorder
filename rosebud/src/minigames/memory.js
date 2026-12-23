const PASSWORD_PAIRS = [
  'EncryptedWire_01','Memo_Dissent','Ledger_Open','Prior_Auth_99',
  'Sub_Ledger_X','Oracle_Key_4','Void_Clause','Shadow_Holdings'
];

// 5. PASSWORD MEMORY
function buildMemory(ctx) {
  const cfg = MINIGAME_VARIANTS_CONFIG[ctx.variant];
  const emojis = (cfg && cfg.pairs) ? cfg.pairs.slice(0, 4) : PASSWORD_PAIRS.slice(0, 4);
  const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5).map((v, i) => ({ value: v, id: i, open: false, match: false }));
  const state = { deck, flip: [], matched: 0, lock: 0, attempts: 0 };
  const TIMER = 10000;
  
  return {
    id: 'memory', label: MINIGAME_LABELS.memory, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      this._elapsed += dt * 1000;
      if (this._elapsed >= TIMER) this._ended = true;
      if (this._ended) return;

      if (state.lock > 0) {
        state.lock -= dt;
        if (state.lock <= 0 && state.flip.length === 2) {
          state.deck[state.flip[0]].open = false;
          state.deck[state.flip[1]].open = false;
          state.flip = [];
        }
      }
      if (state.matched >= 4) {
        this._score = 100;
        this._ended = true;
      }
    },
    render(ctx, x, y, w, h) {
      rect(x, y, w, h, '#1a1230');
      txt(this.label, x + w / 2, y + 14, 7, COL.yel, false);
      for (let i = 0; i < state.deck.length; i++) {
        const c = state.deck[i];
        const bx = x + 20 + (i % 4) * 68;
        const by = y + 36 + Math.floor(i / 4) * 72;
        rect(bx, by, 58, 58, c.match ? 'rgba(74,222,128,0.25)' : c.open ? '#fff' : 'rgba(255,255,255,0.08)', 4, c.match ? COL.grn : '#666', 1);
        txt(c.open || c.match ? c.value : '?', bx + 29, by + 30, 18, c.match ? COL.grn : c.open ? '#111' : COL.cyan, false);
      }
      txt(`Pairs ${state.matched}/4 • ${state.attempts} tries`, x + w / 2, y + 196, 5, COL.cyan, false);
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended || state.lock > 0) return;
      if (evt.type === 'mousedown') {
        const p = getMiniPointer(evt);
        if (!p) return;

        for (let i = 0; i < state.deck.length; i++) {
          const bx = 20 + (i % 4) * 68;
          const by = 36 + Math.floor(i / 4) * 72;
          const c = state.deck[i];
          if (p.x > bx && p.x < bx + 58 && p.y > by && p.y < by + 58 && !c.open && !c.match) {
            c.open = true;
            state.flip.push(i);
            if (state.flip.length === 2) {
              state.attempts++;
              if (state.deck[state.flip[0]].value === state.deck[state.flip[1]].value) {
                state.deck[state.flip[0]].match = true;
                state.deck[state.flip[1]].match = true;
                state.flip = [];
                state.matched += 1;
                this._score += 25;
              } else {
                state.lock = 1.0;
              }
            }
            return;
          }
        }
      }
    },
    getPerformance() { return scoreToPerformance(this._score); },
    getScore() { return this._score; },
    isDone() { return this._ended; }
  };
}
