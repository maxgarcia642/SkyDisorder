// SkyDisorder — Mouse, keys and touch.

/** Where an event is on the canvas, in the units everything is drawn in. */
function getCanvasPointer(evt) {
  if (!evt || typeof evt.clientX !== 'number' || typeof evt.clientY !== 'number') return null;
  const rect = C.getBoundingClientRect();
  return { mx: (evt.clientX - rect.left) * (W / rect.width), my: (evt.clientY - rect.top) * (H / rect.height), rect };
}
/** The same, and remembered: buttons light up under the pointer. */
function trackPointer(evt) {
  const p = getCanvasPointer(evt);
  if (p) { if (p.mx !== st.mouseX || p.my !== st.mouseY) UI.mark = null; st.mouseX = p.mx; st.mouseY = p.my; }   // the keyboard's mark goes when the pointer moves
  return p;
}

/** Every page but the course: whatever was drawn last under this spot. */
function onCanvasClick(mx, my) { ensureAudio(); if (!(st.transition > 0) && !UI.click(mx, my)) dismissLine(mx, my); }  // while a page fades, nothing counts; a tap on a line that covers no button puts the line away

function handleMiniInput(evt) { const mini = activeMini(); if (mini) mini.handleInput(evt); }

// ── mouse ────────────────────────────────────────────────────────────────────────────────
/** On the course a press counts when the button goes down, not when it comes up: the meter is about moments. */
function pressCourse(mx, my, touch, by) {
  ensureAudio(); if (st.transition > 0) return;
  if (st.ledgerOverlayOpen) { if (!UI.click(mx, my)) closeLedger(); } else if (!dismissLine(mx, my)) Golf.down(mx, my, touch, by);   // lines are only up while the ball flies or lies: a tap on one is never a swing
}
/** The golf has had this press: the click that follows it is not meant for the next screen. */
let pressTaken = false;

C.addEventListener('mousedown', evt => {
  const p = trackPointer(evt); pressTaken = false; if (!p) return;
  if (st.screen !== 'playing') { handleMiniInput(evt); return; }
  pressTaken = true; if (!evt.button) pressCourse(p.mx, p.my, false);
});
C.addEventListener('click', evt => { const p = trackPointer(evt), taken = pressTaken; pressTaken = false; if (p && !taken) onCanvasClick(p.mx, p.my); });
window.addEventListener('mouseup', evt => { const p = getCanvasPointer(evt); if (!p) return; Golf.up(p.mx, p.my, evt.button ? '' : 'pointer'); handleMiniInput(evt); });
C.addEventListener('mousemove', evt => {
  const p = trackPointer(evt); if (!p) return;
  if (st.screen === 'playing') Golf.drag(p.mx, p.my); else handleMiniInput(evt);
});

/** Scroll what is too long for the screen: the two long pages, and with LARGE TEXT every page. → false when there is nothing of the kind */
function scrollPage(by) {
  if (FLOW.live) return UI.scroll(by); const run = { footnotes: scrollFootnotes, said: scrollSaid }[st.screen]; if (run) run(by); return !!run;
}
let wheelAt = 0;
C.addEventListener('wheel', evt => {
  if (scrollPage(evt.deltaY)) evt.preventDefault();
  else if (st.screen === 'playing') { evt.preventDefault(); if (!FLOW.live && !st.ledgerOverlayOpen && Math.abs(evt.deltaY) > 3 && performance.now() - wheelAt > 130) { wheelAt = performance.now(); Golf.wheel(evt.deltaY); } }
}, { passive: false });

// ── touch ────────────────────────────────────────────────────────────────────────────────
/** Where a finger went down on a page. Lifted at the same spot it is a click; moved, it scrolls. On the course it counts when it goes down, but on a card that scrolls there. */
let tap = null;
const asMouse = (type, evt) => { const t = evt.changedTouches[0]; return { type, clientX: t.clientX, clientY: t.clientY, key: null }; }, finger = (t) => `finger ${t.identifier}`;       // each finger has a name: a swing that is held ends with the one that began it
C.addEventListener('touchstart', evt => {
  evt.preventDefault(); const like = asMouse('mousedown', evt), p = trackPointer(like); tap = null; if (!p) return;
  if (st.screen === 'playing' && !FLOW.live) { pressCourse(p.mx, p.my, true, finger(evt.changedTouches[0])); return; }
  tap = { x: p.mx, y: p.my, at: p.my, far: false, course: st.screen === 'playing' }; handleMiniInput(like);
}, { passive: false });
C.addEventListener('touchmove', evt => {
  evt.preventDefault(); const like = asMouse('mousemove', evt), p = trackPointer(like); if (!p) return;
  if (st.screen === 'playing' && !tap) { Golf.drag(p.mx, p.my); return; }
  handleMiniInput(like); if (!tap) return;
  if (Math.hypot(p.mx - tap.x, p.my - tap.y) > 14) tap.far = true; if (tap.far) { scrollPage(tap.at - p.my); tap.at = p.my; }      // not before: a tap that is not quite steady would land on the card beside the one it was meant for
}, { passive: false });
const touchOver = (evt) => {
  evt.preventDefault(); ensureAudio(); const like = asMouse('mouseup', evt), p = getCanvasPointer(like), was = tap; tap = null;
  if (p && !was) for (const t of evt.changedTouches) { if (evt.type === 'touchcancel') Golf.letGo(finger(t)); else Golf.up(p.mx, p.my, finger(t)); }
  else if (was) { handleMiniInput(like); if (!was.far && evt.type === 'touchend') { if (!was.course) onCanvasClick(was.x, was.y); else if (st.screen === 'playing' && FLOW.live) pressCourse(was.x, was.y, true); } }      // the card the finger went down on has to be there still
  st.mouseX = st.mouseY = -99;
};
C.addEventListener('touchend', touchOver, { passive: false });
C.addEventListener('touchcancel', touchOver, { passive: false });

// ── keys ─────────────────────────────────────────────────────────────────────────────────
const isKey = (evt, ...names) => names.includes(evt.key.length === 1 ? evt.key.toLowerCase() : evt.key);
const SCROLL_KEYS = { ArrowUp: -60, ArrowDown: 60, PageUp: -340, PageDown: 340, Home: -1e6, End: 1e6 };
/** → false when this is none of the keys that scroll */
function scrollKey({ key }) { const by = SCROLL_KEYS[key]; if (!by) return false; if (FLOW.live && key.startsWith('Page')) UI.page(Math.sign(by)); else scrollPage(by); return true; }
/** On most screens a key presses the button that names it. What no button wants scrolls a long page. */
const pageKey = (evt) => { if (UI.named(evt.key)) { if (!evt.repeat) UI.key(evt.key); } else scrollKey(evt); };

const KEYS = {
  playing(evt) {
    if (st.ledgerOverlayOpen) { pageKey(evt); return; }
    if (Golf.key(evt.key, evt.repeat) || (FLOW.live && scrollKey(evt))) return; if (!evt.repeat && isKey(evt, 'p')) openPivot();
  },
  menu(evt) {
    const items = getMenuItems(), odd = items.length % 2, n = items.length + odd, slot = odd && st.menuIndex ? st.menuIndex + 1 : st.menuIndex, to = (i) => { st.menuIndex = (i + items.length) % items.length; FLOW.want = items[st.menuIndex].action; playClick(); };
    const row = (by) => { const s = (slot + by + n) % n; to(odd ? Math.max(0, s - 1) : s); };                          // with an odd number of items the first one is two wide
    if (isKey(evt, 'ArrowUp')) row(-2); else if (isKey(evt, 'ArrowDown')) row(2); else if (isKey(evt, 'ArrowLeft')) to(st.menuIndex - 1); else if (isKey(evt, 'ArrowRight')) to(st.menuIndex + 1);
    else if (evt.shiftKey && isKey(evt, 'e')) menuAction('preview_epilogue'); else if (evt.shiftKey && isKey(evt, 's')) menuAction('preview_spoon');
    else if (isKey(evt, 'f')) to(items.findIndex(item => item.action === 'footnotes'));
    else if (isKey(evt, 'Enter', ' ') && !evt.repeat) menuAction(items[clamp(st.menuIndex, 0, items.length - 1)].action); else scrollKey(evt);
  },
};

document.addEventListener('keydown', evt => {
  if (!evt.key || evt.ctrlKey || evt.metaKey || evt.altKey) return;
  if (evt.key === 'Tab' && UI.walks()) { evt.preventDefault(); ensureAudio(); if (!(st.transition > 0) && UI.tab(evt.shiftKey ? -1 : 1)) playClick(); return; }   // TAB walks over a page's buttons
  ensureAudio(); if (isKey(evt, 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ') && st.screen !== 'repo') evt.preventDefault();
  handleMiniInput(evt); if (!(st.transition > 0)) (KEYS[st.screen] || pageKey)(evt);
});
document.addEventListener('keyup', evt => { if (!evt.key) return; Golf.keyUp(evt.key); handleMiniInput(evt); });

// Nobody loses a hole because the tab was closed, and no key stays pressed behind another window.
const letGo = () => { Golf.letGo(); const mini = activeMini(); if (mini) mini.letGo(); };
window.addEventListener('blur', letGo);
window.addEventListener('pagehide', () => saveRun());
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); saveRun(); } });
