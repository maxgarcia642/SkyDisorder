const TTT_QUESTIONS = [
  'Explain fractional dirt?','Reverse a synergy?','Design a stealth yacht?','Pre-violate an audit?','Roast a pitch deck?','Pivot to nowhere?'
];

// 8. WHITEBOARD INTERVIEW (Tic-Tac-Toe)
function buildTtt(ctx) {
  const board = Array(9).fill(null); // 'X' = player, 'O' = AI
  const state = { 
    board, winner: null, turn: 'X', aiThinking: 0, 
    question: TTT_QUESTIONS[Math.floor(Math.random()*TTT_QUESTIONS.length)] 
  };
  const TIMER = 10000;
  
  function checkWin(b, mark) {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return wins.some(w => w.every(i => b[i] === mark));
  }
  
  function aiMove() {
    const empty = state.board.map((v,i) => v === null ? i : -1).filter(i => i >= 0);
    if (!empty.length) return;
    // win
    for (const i of empty) { state.board[i] = 'O'; if (checkWin(state.board, 'O')) return; state.board[i] = null; }
    // block
    for (const i of empty) { state.board[i] = 'X'; if (checkWin(state.board, 'X')) { state.board[i] = 'O'; return; } state.board[i] = null; }
    // center
    if (state.board[4] === null) { state.board[4] = 'O'; return; }
    // random
    state.board[empty[Math.floor(Math.random() * empty.length)]] = 'O';
  }

  return {
    id: 'ttt', label: MINIGAME_LABELS.ttt, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      if (this._ended) return;
      this._elapsed += dt * 1000;
      
      if (state.turn === 'O' && state.aiThinking > 0) {
        state.aiThinking -= dt;
        if (state.aiThinking <= 0) {
          aiMove();
          if (checkWin(state.board, 'O')) { state.winner = 'O'; this._ended = true; }
          else if (state.board.every(v => v !== null)) { 
            state.winner = 'draw'; 
            this._ended = true; 
            this._score = 55; 
          }
          else state.turn = 'X';
        }
      }
      if (this._elapsed >= TIMER) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      rect(x, y, w, h, '#1a1a2e');
      txt(this.label, x + w / 2, y + 14, 6, COL.yel, false);
      txt(state.question, x + w / 2, y + 28, 4, COL.dim, false);
      const ox = x + 60, oy = y + 40;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const cx = ox + c * 62, cy = oy + r * 50;
        rect(cx, cy, 56, 44, 'rgba(255,255,255,0.06)', 4, '#555', 1);
        if (state.board[idx] === 'X') txt('X', cx + 28, cy + 22, 18, COL.cyan, true);
        else if (state.board[idx] === 'O') txt('O', cx + 28, cy + 22, 18, COL.red, true);
      }
      if (state.winner) {
        const msg = state.winner === 'X' ? 'YOU WIN!' : state.winner === 'O' ? 'AI WINS' : 'DRAW';
        txt(msg, x + w / 2, y + 196, 8, state.winner === 'X' ? COL.grn : state.winner === 'draw' ? COL.yel : COL.red, true);
      } else {
        txt(state.turn === 'X' ? 'Your move (X)' : 'AI thinking...', x + w / 2, y + 196, 5, COL.cyan, false);
      }
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended || state.turn !== 'X') return;
      if (evt.type === 'mousedown') {
        const p = getMiniPointer(evt);
        if (!p) return;

        const ox = 60, oy = 40;
        for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
          const cx = ox + col * 62, cy = oy + row * 50;
          if (p.x > cx && p.x < cx + 56 && p.y > cy && p.y < cy + 44) {
            const idx = row * 3 + col;
            if (state.board[idx] !== null) return;
            state.board[idx] = 'X';
            this._score += 15;
            if (checkWin(state.board, 'X')) {
              state.winner = 'X';
              this._score = 100;
              this._ended = true;
              return;
            }
            if (state.board.every(v => v !== null)) {
              state.winner = 'draw';
              this._score = 55;
              this._ended = true;
              return;
            }
            state.turn = 'O';
            state.aiThinking = 0.4;
            return;
          }
        }
      } else if (evt.type === 'keydown') {
        const num = parseInt(evt.key);
        if (num >= 1 && num <= 9 && state.board[num-1] === null) {
          const idx = num - 1;
          state.board[idx] = 'X';
          this._score += 15;
          if (checkWin(state.board, 'X')) { 
            state.winner = 'X'; 
            this._score = 100; 
            this._ended = true; 
            return; 
          }
          if (state.board.every(v => v !== null)) { 
            state.winner = 'draw'; 
            this._score = 55; 
            this._ended = true; 
            return; 
          }
          state.turn = 'O';
          state.aiThinking = 0.4;
        }
      }
    },
    getPerformance() { 
      if (state.winner === 'X') return scoreToPerformance(100);
      if (state.winner === 'draw') return scoreToPerformance(55);
      if (state.winner === 'O') return scoreToPerformance(25);
      return scoreToPerformance(this._score); 
    },
    getScore() { return this._score; },
    isDone() { return this._ended; }
  };
}
