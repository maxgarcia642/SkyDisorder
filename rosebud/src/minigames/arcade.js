// SkyDisorder — The arcade: all twelve cabinets, for their own sake.

const ARCADE_GAME_IDS = ['pong', 'breakout', 'catch', 'flappy', 'memory', 'rps', 'tetris', 'ttt', 'twentyforty', 'tax_shelter_tetris', 'stealth_mode', 'pivot_roulette'];

function startArcade(index = st.arcadeSelection) {
  st.arcadeSelection = index; st.arcadeGameId = ARCADE_GAME_IDS[index] || 'pong'; st.arcadeMini = createMinigameInstance(st.arcadeGameId);
  Object.assign(st, { arcadePhase: 'play', arcadeScore: 0, arcadeEnd: null }); playClick();
}
/** However a game ends, its score counts. */
function endArcade() {
  const mini = st.arcadeMini; if (!mini || st.arcadePhase !== 'play') return;
  const end = onMinigameResolve(mini), best = st.arcadeBest[st.arcadeGameId] || 0; st.arcadeScore = mini.getPoints(); st.arcadePhase = 'result';
  st.arcadeEnd = { line: end.line, won: end.won, record: st.arcadeScore > best, at: st.time }; st.arcadeBest[st.arcadeGameId] = Math.max(best, st.arcadeScore); if (end.won) playSuccess(); else playFail(); saveMeta();
}
function leaveArcadeGame() { st.arcadeMini = null; st.arcadePhase = 'select'; playClick(); }
function updateArcade(dt) {
  const mini = st.arcadeMini; if (st.arcadePhase !== 'play' || !mini) return;
  mini.update(dt); st.arcadeScore = mini.getPoints(); if (mini.isDone()) endArcade();
}

let arcadePointer = '';
function drawArcade() {
  const id = st.arcadeGameId, name = MINIGAME_LABELS[id] || id;
  if (st.arcadePhase === 'play' && st.arcadeMini) {
    drawShotGame(st.arcadeMini, name.toUpperCase(), `${commas(st.arcadeScore)} points, best ${commas(st.arcadeBest[id] || 0)}`);
    UI.button(W / 2 - 90, 482, 180, 34, 'END THE GAME', endArcade, { px: 21, key: 'Escape', color: COL.red }); return;
  }
  if (st.arcadePhase === 'result') {
    const end = st.arcadeEnd || {}, best = st.arcadeBest[id] || 0; sheet('GAME OVER', end.won ? COL.grn : COL.ora, 145, 70, W - 290); small(name, W / 2, 132, 26, COL.cyan, 'center'); txt(commas(st.arcadeScore), W / 2, 196, 40, '#fff'); small(end.record ? 'A NEW RECORD' : `best ${commas(best)}`, W / 2, 244, 24, end.record ? COL.gold : COL.mute, 'center'); if (end.line) smallWrap(end.line, W / 2, 290, 21, 410, COL.pale, 'center', 4);
    UI.button(W / 2 - 190, 420, 185, 42, 'PLAY AGAIN', () => { if (st.time - end.at > 0.6) startArcade(); }, { px: 26, on: true, key: ' |Enter', color: COL.grn }); UI.button(W / 2 + 5, 420, 185, 42, 'OTHER GAMES', leaveArcadeGame, { px: 23, key: 'Escape', color: COL.cyan }); return;
  }
  page('ARCADE', COL.pink, `${ARCADE_GAME_IDS.length} cabinets`, 'free play'); const at = `${st.mouseX},${st.mouseY}`, moved = at !== arcadePointer; arcadePointer = at;          // a pointer that only lies there does not take the choice back from the arrow keys
  const mark = UI.mark && UI.mark.where === UI.where() ? UI.mark : null;                               // one choice for all: TAB brings it along, and the arrow keys take TAB's mark away. ENTER starts what says PLAY
  ARCADE_GAME_IDS.forEach((game, i) => {
    const x = 34 + (i % 3) * 229, y = 60 + Math.floor(i / 3) * 109, hover = st.mouseX > x && st.mouseX < x + 222 && st.mouseY > y && st.mouseY < y + 101; if ((hover && moved) || (mark && mark.x === x && mark.y === y)) st.arcadeSelection = i; const on = st.arcadeSelection === i, skin = MINI_WINDOW_SKINS[game] || MINI_WINDOW_SKINS.default, label = MINIGAME_LABELS[game] || game;
    rect(x, y, 222, 101, skin.shell, 8, on ? '#fff' : skin.border, on ? 3 : 1.5); rect(x + 10, y + 10, 202, 56, skin.fill, 5); small(label, x + 111, y + 38, Math.min(25, 196 / (label.length * readWide)), skin.label, 'center'); small(`best ${commas(st.arcadeBest[game] || 0)}`, x + 14, y + 84, 18, COL.gold); if (on) small('PLAY', x + 208, y + 84, 20, '#fff', 'right'); UI.area(x, y, 222, 101, () => startArcade(i));
  });
  const move = (by) => () => { UI.mark = null; st.arcadeSelection = (st.arcadeSelection + by + 12) % 12; playClick(); }; UI.hot('ArrowLeft', move(-1)); UI.hot('ArrowRight', move(1)); UI.hot('ArrowUp', move(-3)); UI.hot('ArrowDown', move(3)); UI.hot(' |Enter', () => startArcade());
  UI.button(34, 502, 190, 32, 'TRAINING CAMP', () => { playClick(); transitionTo('training'); }, { px: 21, color: COL.ora, key: 't' }); small('arrows and ENTER, or click', W - 38, 518, 18, COL.mute, 'right'); backButton();
}
