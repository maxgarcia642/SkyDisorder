const HIERARCHY_2048 = [
  '', 'Dirt', 'Parcel', 'Plot', 'Acre',
  'Tract', 'Estate', 'Holding', 'Syndicate', 'Fiefdom', 'Token'
];

// 9. SPRINT PLANNING 2048
function buildTwentyForty(ctx) {
  const SIZE = 4;
  const grid = Array.from({length:SIZE}, ()=>Array(SIZE).fill(0));
  
  function addRandom() {
    const empty = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (!grid[r][c]) empty.push([r,c]);
    if (!empty.length) return false;
    const [r,c] = empty[Math.floor(Math.random()*empty.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    return true;
  }
  
  addRandom(); addRandom();
  
  function canMove() {
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) return true;
      if (c < SIZE-1 && grid[r][c] === grid[r][c+1]) return true;
      if (r < SIZE-1 && grid[r][c] === grid[r+1][c]) return true;
    }
    return false;
  }
  
  const state = { score: 0, maxTile: 2 };
  const TIMER = 15000;
  
  function slide(row) {
    let arr = row.filter(v => v);
    const merged = [];
    for (let i = 0; i < arr.length; i++) {
      if (i < arr.length - 1 && arr[i] === arr[i+1]) {
        merged.push(arr[i] * 2);
        state.score += arr[i] * 2;
        i++;
      } else merged.push(arr[i]);
    }
    while (merged.length < SIZE) merged.push(0);
    return merged;
  }
  
  const TILE_COLORS = {0:'rgba(255,255,255,0.04)',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
  
  return {
    id: 'twentyforty', label: MINIGAME_LABELS.twentyforty, timerMs: TIMER,
    _elapsed: 0, _score: 0, _ended: false,
    update(dt) {
      if (this._ended) return;
      this._elapsed += dt * 1000;
      if (this._elapsed >= TIMER) this._ended = true;
    },
    render(ctx, x, y, w, h) {
      rect(x, y, w, h, '#0f0a1a');
      txt(this.label, x + w / 2, y + 12, 6, COL.yel, false);
      const SZ = 42, ox = x + (w - SIZE * SZ) / 2, oy = y + 28;
      rect(ox - 3, oy - 3, SIZE * SZ + 6, SIZE * SZ + 6, 'rgba(187,173,160,0.3)', 4);
      for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
        const v = grid[r][c];
        const bg = TILE_COLORS[v] || '#3c3a32';
        rect(ox + c * SZ + 2, oy + r * SZ + 2, SZ - 4, SZ - 4, bg, 3);
        if (v) {
          const fontSize = v >= 1024 ? 7 : v >= 128 ? 8 : 10;
          txt(String(v), ox + c * SZ + SZ / 2, oy + r * SZ + SZ / 2, fontSize, v >= 8 ? '#fff' : '#776e65', false);
        }
      }
      const tierIdx = Math.min(HIERARCHY_2048.length-1, Math.max(0, Math.floor(Math.log2(state.maxTile)) - 1));
      txt(`Score ${state.score} • ${HIERARCHY_2048[tierIdx]} tier`, x + w / 2, y + 196, 5, COL.cyan, false);
      drawCorporateTimer(ctx, x, y, w, this._elapsed, this.timerMs);
    },
    handleInput(evt) {
      if (this._ended) return;

      const move = (dir) => {
        let changed = false;
        if (dir === 'left') {
          for (let r = 0; r < SIZE; r++) { const nw = slide(grid[r]); if (nw.join() !== grid[r].join()) changed = true; grid[r] = nw; }
        } else if (dir === 'right') {
          for (let r = 0; r < SIZE; r++) { const nw = slide([...grid[r]].reverse()).reverse(); if (nw.join() !== grid[r].join()) changed = true; grid[r] = nw; }
        } else if (dir === 'up') {
          for (let c = 0; c < SIZE; c++) { const col = grid.map(r => r[c]); const nw = slide(col); if (nw.join() !== col.join()) changed = true; for (let r = 0; r < SIZE; r++) grid[r][c] = nw[r]; }
        } else if (dir === 'down') {
          for (let c = 0; c < SIZE; c++) { const col = grid.map(r => r[c]).reverse(); const nw = slide(col).reverse(); const orig = grid.map(r => r[c]); if (nw.join() !== orig.join()) changed = true; for (let r = 0; r < SIZE; r++) grid[r][c] = nw[r]; }
        }

        if (changed) addRandom();

        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (grid[r][c] > state.maxTile) state.maxTile = grid[r][c];

        const tierScore = Math.min(100, Math.floor(Math.log2(Math.max(2, state.maxTile))) * 14);
        this._score = tierScore;

        if (!canMove()) this._ended = true;
      };

      if (evt.type === 'mousedown') {
        const p = getMiniPointer(evt);
        if (!p) return;

        if (p.y < 100) move('up');
        else if (p.y > 160) move('down');
        else if (p.x < 100) move('left');
        else move('right');
      } else if (evt.type === 'keydown') {
        if (evt.key === 'ArrowLeft') move('left');
        if (evt.key === 'ArrowRight') move('right');
        if (evt.key === 'ArrowUp') move('up');
        if (evt.key === 'ArrowDown') move('down');
      }
    },
    getPerformance() { return scoreToPerformance(this._score); },
    getScore() { return this._score; },
    isDone() { return this._ended; }
  };
}
