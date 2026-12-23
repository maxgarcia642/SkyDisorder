// SkyDisorder — Drawing helpers: text, panels, buttons, pictures.

// Fix #14 — Sprite loader fallback
const FALLBACK_SPRITE = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const x = c.getContext('2d'); x.fillStyle = '#f0f'; x.fillRect(0,0,1,1);
  const img = new Image(); img.src = c.toDataURL(); return img;
})();

function drawSprite(img, x, y, w, h) {
  const s = (img && img.complete && img.naturalWidth) ? img : FALLBACK_SPRITE;
  X.drawImage(s, x, y, w, h);
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function rect(x, y, w, h, color, radius = 0, stroke = null, line = 1) {
  X.save();
  if (radius > 0) {
    roundRectPath(X, x, y, w, h, radius);
    X.fillStyle = color;
    X.fill();
    if (stroke) {
      X.strokeStyle = stroke;
      X.lineWidth = line;
      X.stroke();
    }
  } else {
    X.fillStyle = color;
    X.fillRect(x, y, w, h);
    if (stroke) {
      X.strokeStyle = stroke;
      X.lineWidth = line;
      X.strokeRect(x, y, w, h);
    }
  }
  X.restore();
}

function txt(text, x, y, size, color, outline = true, align = 'center') {
  X.save();
  X.font = `bold ${size}px "Press Start 2P","Courier New",monospace`;
  X.textAlign = align;
  X.textBaseline = 'middle';
  if (outline) {
    X.lineWidth = Math.max(2, size / 5);
    X.strokeStyle = 'rgba(0,0,0,0.9)';
    X.strokeText(text, x, y);
  }
  X.fillStyle = color;
  X.fillText(text, x, y);
  X.restore();
}

// CS-10 PERF: wrapLines is called every frame by many static-text overlays
// (bureaucracy, pitch, review, pivot, spoon ceremony, epilogue, IPO, gameover,
// boardroom, HUD footnote toast). Each call previously allocated a split array,
// intermediate strings, and a result array on EVERY frame the overlay was open,
// producing steady GC pressure. Since the input text and wrap width are constant
// while an overlay is up, we memoize by "text|maxChars" so a cache hit returns
// the same array with zero allocations. Behavior/output is identical.
const _wrapCache = new Map();
const _WRAP_CACHE_LIMIT = 400;

function computeWrapLines(text, maxChars) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function wrapLines(text, maxChars) {
  const key = maxChars + '|' + text;
  const cached = _wrapCache.get(key);
  if (cached) return cached;
  const lines = computeWrapLines(text, maxChars);
  // Simple size cap to prevent unbounded growth from highly dynamic text.
  if (_wrapCache.size >= _WRAP_CACHE_LIMIT) _wrapCache.clear();
  _wrapCache.set(key, lines);
  return lines;
}

function panel(x, y, w, h, title = '') {
  rect(x, y, w, h, 'rgba(10,20,16,0.92)', 8, COL.cyan, 2);
  if (title) {
    rect(x, y, w, 24, 'rgba(58,24,64,0.95)', 8);
    txt(title, x + w / 2, y + 12, 8, COL.cyan, false);
  }
}

function drawButton(x, y, w, h, label, active = false, color = COL.yel, pulse = false) {
  const hovered = st.mouseX > x && st.mouseX < x + w && st.mouseY > y && st.mouseY < y + h;
  const actualColor = hovered ? COL.white : color;
  const fill = active ? actualColor : (hovered ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.65)');
  const fg = active ? '#111' : actualColor;
  const glow = pulse ? 8 + Math.sin(st.time * 7) * 4 : (hovered ? 6 : 0);
  X.save();
  if (glow > 0) {
    X.shadowColor = actualColor;
    X.shadowBlur = glow;
  }
  rect(x, y, w, h, fill, 5, active ? actualColor : (hovered ? COL.white : '#4a4a4a'), active || hovered ? 2 : 1);
  X.restore();
  const fontSize = clamp(Math.min(10, w / Math.max(5, label.length * 0.8)), 5, 10);
  txt(label, x + w / 2, y + h / 2, fontSize, fg, false);
}

// Fix #11 — lerp helper
function lerp(a, b, t) { return a + (b - a) * t; }

function getRarityColor(r) {
  if (r === 'legendary') return COL.gold;
  if (r === 'epic') return COL.pur;
  if (r === 'rare') return COL.cyan;
  if (r === 'uncommon') return COL.grn;
  return '#888';
}

const _sprites = {};

function loadSprite(path) {
  if (_sprites[path]) return _sprites[path];
  const img = new Image();
  img.src = path;
  _sprites[path] = img;
  return img;
}
