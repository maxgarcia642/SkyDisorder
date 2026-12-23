const RPS_CHOICES = [
  { id:'rock', label:'LAWYER', beats:'scissors' },
  { id:'paper', label:'SIGN', beats:'rock' },
  { id:'scissors', label:'WALK AWAY', beats:'paper' }
];

// 6. NEGOTIATION RPS
function buildRps(ctx) {
  const cfg = MINIGAME_VARIANTS_CONFIG[ctx.variant];
  const choices = (cfg && cfg.choices) ? cfg.choices : RPS_CHOICES;
  const state = {
    round: 0, maxRounds: 3, wins: 0, losses: 0, draws: 0,
    playerChoice: null, aiChoice: null, result: null, resultTimer: 0,
    opponent: KAREN_NAMES[Math.floor(Math.random() * KAREN_NAMES.length)]
  };
  const TIMER = 10000;
  return {
    id: 'rps', label: MINIGAME_LABELS.rps, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      if (this._ended) return;
      this._elapsed += dt * 1000;
      
      if (state.resultTimer > 0) {
        state.resultTimer -= dt;
        if (state.resultTimer <= 0) {
          state.playerChoice = null;
          state.aiChoice = null;
          state.result = null;
          if (state.round >= state.maxRounds) this._ended = true;
        }
      }
      
      if (this._elapsed >= TIMER) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      rect(x, y, w, h, '#1a0d2e');
      txt(this.label, x + w / 2, y + 14, 7, COL.yel, false);
      txt(`vs ${state.opponent}`, x + w / 2, y + 30, 5, COL.pink, false);
      
      if (state.playerChoice && state.aiChoice) {
        txt(state.playerChoice.label, x + 75, y + 80, 10, COL.white, false);
        txt('VS', x + w / 2, y + 80, 10, COL.ora, false);
        txt(state.aiChoice.label, x + 225, y + 80, 10, COL.white, false);
        const rColor = state.result === 'WIN' ? COL.grn : state.result === 'LOSE' ? COL.red : COL.yel;
        txt(state.result, x + w / 2, y + 120, 12, rColor, true);
      } else if (!this._ended) {
        txt('Pick your move!', x + w / 2, y + 70, 7, COL.cyan, false);
        for (let i = 0; i < 3; i++) {
          const ch = choices[i];
          rect(x + 20 + i * 96, y + 90, 80, 60, 'rgba(255,255,255,0.08)', 6, COL.cyan, 1);
          txt(ch.label, x + 60 + i * 96, y + 118, 7, COL.white, false);
          txt(ch.id.toUpperCase(), x + 60 + i * 96, y + 142, 4, COL.dim, false);
        }
      }
      
      txt(`W${state.wins} L${state.losses} D${state.draws} • R${state.round}/${state.maxRounds}`, x + w / 2, y + 196, 5, COL.cyan, false);
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended || state.resultTimer > 0) return;
      if (evt.type === 'mousedown') {
        const p = getMiniPointer(evt);
        if (!p) return;

        for (let i = 0; i < 3; i++) {
          if (p.x > 20 + i * 96 && p.x < 100 + i * 96 && p.y > 90 && p.y < 150) {
            state.playerChoice = choices[i];
            this._lastPivotChoiceId = choices[i].id; // GP-8-EXT: last narrative for pivot_roulette reward
            state.aiChoice = choices[Math.floor(Math.random() * 3)];
            state.round++;
            if (state.playerChoice.id === state.aiChoice.id) {
              state.result = 'DRAW';
              state.draws++;
              this._score = Math.min(100, this._score + 10);
            }
            else if (state.playerChoice.beats === state.aiChoice.id) {
              state.result = 'WIN';
              state.wins++;
              this._score = Math.min(100, this._score + 34);
            }
            else {
              state.result = 'LOSE';
              state.losses++;
            }
            state.resultTimer = 1.3;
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
