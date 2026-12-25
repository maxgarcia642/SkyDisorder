// SkyDisorder — The arcade: all twelve cabinets, for their own sake.

const ARCADE_GAME_IDS = ['pong', 'breakout', 'catch', 'flappy', 'memory', 'rps', 'tetris', 'ttt', 'twentyforty', 'tax_shelter_tetris', 'stealth_mode', 'pivot_roulette'];

/** again: the same game once more, which nobody needs to have explained. */
function startArcade(index = st.arcadeSelection, again = false) {
  st.arcadeSelection = index; st.arcadeGameId = ARCADE_GAME_IDS[index] || 'pong'; st.arcadeMini = createMinigameInstance(st.arcadeGameId); st.arcadeMini.begun = again;
  Object.assign(st, { arcadePhase: 'play', arcadeScore: 0, arcadeEnd: null }); playClick();
}
/** However a game ends, its score counts. */
function endArcade() {
  const mini = st.arcadeMini; if (!mini || st.arcadePhase !== 'play') return;
  const end = onMinigameResolve(mini), key = bestKey(st.arcadeGameId), best = st.arcadeBest[key] || 0; st.arcadeScore = mini.getPoints(); st.arcadePhase = 'result';
  st.arcadeEnd = { line: end.line, won: end.won, record: st.arcadeScore > best, at: st.time }; st.arcadeBest[key] = Math.max(best, st.arcadeScore); if (end.won) playSuccess(); else playFail(); saveMeta();
}
function leaveArcadeGame() { st.arcadeMini = null; st.arcadePhase = 'select'; playClick(); }
function updateArcade(dt) {
  const mini = st.arcadeMini; if (st.arcadePhase !== 'play' || !mini || miniWaits(mini)) return;
  mini.update(dt); st.arcadeScore = mini.getPoints(); if (mini.isDone()) endArcade();
}

let arcadePointer = '';
function drawArcade() {
  const id = st.arcadeGameId, name = MINIGAME_LABELS[id] || id, best = (game) => commas(st.arcadeBest[bestKey(game)] || 0), { level } = st.settings;
  if (st.arcadePhase === 'play' && st.arcadeMini) {
    const mini = st.arcadeMini, points = `${commas(st.arcadeScore)} points, best ${best(id)}`, end = (x, y, high) => UI.button(x, y, 180, high, 'END THE GAME', endArcade, { px: 21, key: 'Escape', color: COL.red });
    if (miniWaits(mini)) { UI.begin(); drawMiniPage(mini, name.toUpperCase(), `Thy best so far: ${best(id)} points.`, 'OTHER GAMES', leaveArcadeGame); return; }
    drawShotGame(mini, name.toUpperCase(), points); if (large()) { small(points, 26, 533, 27, COL.mute); UI.grow(0, 0, 453, 510, () => end(0, 0, 30)); } else end(W / 2 - 90, 482, 34); return;
  }
  if (st.arcadePhase === 'result') {
    const end = st.arcadeEnd || {}, score = commas(st.arcadeScore); sheet('GAME OVER', end.won ? COL.grn : COL.ora, 145, 70, W - 290); UI.line(name, W / 2, 132, 26, COL.cyan, 'center'); if (FLOW.on) txt(score, LARGE.wide / 2, UI.take(56, 0) + 28, 40, '#fff'); else txt(score, W / 2, 196, 40, '#fff'); UI.line(end.record ? 'A NEW RECORD' : `best ${best(id)}`, W / 2, 244, 24, end.record ? COL.gold : COL.mute, 'center'); if (end.line) UI.text(end.line, W / 2, 290, 21, 410, COL.pale, 'center', 4);
    UI.foot(W / 2 - 190, 420, 185, 42, 'PLAY AGAIN', () => { if (st.time - end.at > 0.6) startArcade(undefined, true); }, { px: 26, on: true, key: ' |Enter', color: COL.grn }); UI.foot(W / 2 + 5, 420, 185, 42, 'OTHER GAMES', leaveArcadeGame, { px: 23, key: 'Escape', color: COL.cyan }); return;
  }
  page('ARCADE', COL.pink, `${ARCADE_GAME_IDS.length} cabinets`, level === 'normal' ? 'free play' : `free play, ${level}`); const at = `${st.mouseX},${st.mouseY}`, moved = at !== arcadePointer; arcadePointer = at;          // a pointer that only lies there does not take the choice back from the arrow keys
  const mark = UI.mark && UI.mark.where === UI.where() ? UI.mark : null, cols = FLOW.on ? 2 : 3;                // one choice for all: TAB brings it along, and the arrow keys take TAB's mark away. ENTER starts what says PLAY
  ARCADE_GAME_IDS.forEach((game, i) => {
    const { x, y, w } = UI.at(34 + (i % 3) * 229, 60 + Math.floor(i / 3) * 109, 222, 101), hover = UI.over(x, y, w, 101); if ((hover && moved) || (mark && mark.x === x && mark.y === y)) st.arcadeSelection = i; const on = st.arcadeSelection === i, skin = MINI_WINDOW_SKINS[game] || MINI_WINDOW_SKINS.default, label = MINIGAME_LABELS[game] || game;
    rect(x, y, w, 101, skin.shell, 8, on ? '#fff' : skin.border, on ? 3 : 1.5); rect(x + 10, y + 10, w - 20, 56, skin.fill, 5); small(label, x + w / 2, y + 38, Math.min(25, 196 / (label.length * readWide)), skin.label, 'center'); small(`best ${best(game)}`, x + 14, y + 84, 18, COL.gold); if (on) small('PLAY', x + w - 14, y + 84, 20, '#fff', 'right'); UI.area(x, y, w, 101, () => startArcade(i), '', game);
  });
  const move = (by) => () => { UI.mark = null; st.arcadeSelection = (st.arcadeSelection + by + 12) % 12; FLOW.want = ARCADE_GAME_IDS[st.arcadeSelection]; playClick(); }; UI.hot('ArrowLeft', move(-1)); UI.hot('ArrowRight', move(1)); UI.hot('ArrowUp', move(-cols)); UI.hot('ArrowDown', move(cols)); UI.hot(' |Enter', () => startArcade());
  UI.foot(34, 502, 190, 32, 'TRAINING CAMP', () => { playClick(); transitionTo('training'); }, { px: 21, color: COL.ora, key: 't' }); if (!FLOW.on) small('arrows and ENTER, or click', W - 38, 518, 18, COL.mute, 'right'); backButton();
}
