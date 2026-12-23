const TETRIS_DEPTS = ['SYN','OPT','VIB','HYPE','LED','GRW','SYC'];

// 7. ORG CHART TETRIS
function buildTetris(ctx) {
  const cfg = MINIGAME_VARIANTS_CONFIG[ctx.variant];
  const depts = (cfg && cfg.depts) ? cfg.depts : TETRIS_DEPTS;
  const COLS = 8, ROWS = 12, SZ = 14;
  const SHAPES = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,1],[1,1,0]],
    [[1,1,0],[0,1,1]],
    [[1,0],[1,0],[1,1]],
    [[0,1],[0,1],[1,1]],
    [[1,1,1],[0,1,0]],
  ];
  const COLORS = ['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#e67e22','#1abc9c'];
  const grid = Array.from({length:ROWS}, ()=>Array(COLS).fill(0));
  const colorGrid = Array.from({length:ROWS}, ()=>Array(COLS).fill(null));
  
  const fractionalSprite = loadSprite('assets/fractional_token.webp');
  
  function newPiece() {
    const idx = Math.floor(Math.random()*SHAPES.length);
    return { shape: SHAPES[idx].map(r=>[...r]), color: COLORS[idx], x: 3, y: 0, dept: depts[Math.floor(Math.random()*depts.length)] };
  }
  const state = { piece: newPiece(), score: 0, lines: 0, drop: 0, speed: 0.5 };
  const TIMER = 20000;
  
  function collides(piece, dx, dy) {
    for (let r = 0; r < piece.shape.length; r++)
      for (let c = 0; c < piece.shape[r].length; c++)
        if (piece.shape[r][c]) {
          const nx = piece.x + c + dx, ny = piece.y + r + dy;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && grid[ny][nx]) return true;
        }
    return false;
  }
  
  function lock() {
    for (let r = 0; r < state.piece.shape.length; r++)
      for (let c = 0; c < state.piece.shape[r].length; c++)
        if (state.piece.shape[r][c]) {
          const ny = state.piece.y + r, nx = state.piece.x + c;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) { 
            grid[ny][nx] = 1; 
            colorGrid[ny][nx] = state.piece.color; 
          }
        }
    // clear lines
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (grid[r].every(v => v)) {
        grid.splice(r, 1); colorGrid.splice(r, 1);
        grid.unshift(Array(COLS).fill(0)); colorGrid.unshift(Array(COLS).fill(null));
        cleared++; r++;
      }
    }
    if (cleared > 0) {
      state.lines += cleared;
      state.score += cleared * 100;
    }
    state.piece = newPiece();
    state.speed = Math.max(0.15, 0.5 - state.lines * 0.03);
    return collides(state.piece, 0, 0); // returns true if game over
  }
  
  function rotate() {
    const sh = state.piece.shape;
    const rotated = sh[0].map((_,i) => sh.map(row => row[i]).reverse());
    const old = state.piece.shape;
    state.piece.shape = rotated;
    if (collides(state.piece, 0, 0)) state.piece.shape = old;
  }

  return {
    id: 'tetris', label: MINIGAME_LABELS.tetris, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      if (this._ended) return;
      this._elapsed += dt * 1000;
      
      state.drop += dt;
      if (state.drop >= state.speed) {
        state.drop = 0;
        if (!collides(state.piece, 0, 1)) {
          state.piece.y++;
        } else {
          if (lock()) this._ended = true;
          this._score = Math.min(100, Math.floor((state.lines / 4) * 100));
        }
      }
      
      if (this._elapsed >= TIMER) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      rect(x, y, w, h, '#0a0a1a');
      txt(this.label, x + w / 2, y + 12, 6, COL.yel, false);
      const ox = x + (w - COLS * SZ) / 2, oy = y + 22;
      // grid
      rect(ox - 1, oy - 1, COLS * SZ + 2, ROWS * SZ + 2, 'rgba(255,255,255,0.04)', 0, '#333', 1);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) {
            if (fractionalSprite.complete) {
               ctx.drawImage(fractionalSprite, ox + c * SZ, oy + r * SZ, SZ - 1, SZ - 1);
            } else {
               rect(ox + c * SZ, oy + r * SZ, SZ - 1, SZ - 1, colorGrid[r][c] || '#888', 1);
            }
          }
        }
      }
      // current piece
      if (state.piece) {
        for (let r = 0; r < state.piece.shape.length; r++) {
          for (let c = 0; c < state.piece.shape[r].length; c++) {
            if (state.piece.shape[r][c]) {
              if (fractionalSprite.complete) {
                 ctx.drawImage(fractionalSprite, ox + (state.piece.x + c) * SZ, oy + (state.piece.y + r) * SZ, SZ - 1, SZ - 1);
              } else {
                 rect(ox + (state.piece.x + c) * SZ, oy + (state.piece.y + r) * SZ, SZ - 1, SZ - 1, state.piece.color, 1);
              }
            }
          }
        }
      }
      txt(`${state.lines} lines • ${state.piece.dept}`, x + w / 2, y + 196, 5, COL.cyan, false);
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended) return;
      if (evt.type === 'mousedown') {
        rotate();
      } else if (evt.type === 'keydown') {
        if (evt.key === 'ArrowLeft' && !collides(state.piece, -1, 0)) state.piece.x--;
        if (evt.key === 'ArrowRight' && !collides(state.piece, 1, 0)) state.piece.x++;
        if (evt.key === 'ArrowDown') { if (!collides(state.piece, 0, 1)) state.piece.y++; }
        if (evt.key === 'ArrowUp' || evt.key === ' ') rotate();
      }
    },
    getPerformance() { return scoreToPerformance(this._score); },
    getScore() { return this._score; },
    isDone() { return this._ended; }
  };
}
