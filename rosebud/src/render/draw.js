// SkyDisorder — Drawing helpers: text, panels, buttons, pictures.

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

// Both fonts of the game draw "fi", "fl" and "ff" as one joined letter in a single cell, which squeezes a word in a font where every letter has
// a cell of its own. An invisible mark between the two (U+200C, the zero-width non-joiner) keeps them apart. The same few hundred texts come
// every frame, so the answers are kept.
const APART = new Map();
function apart(text) {
  if (typeof text !== 'string' || text.indexOf('f') < 0) return text;
  let out = APART.get(text); if (out === undefined) { out = text.replace(/f(?=[fil])/g, 'f\u200C'); if (APART.size > 1500) APART.clear(); APART.set(text, out); }
  return out;
}

function txt(text, x, y, size, color, outline = true, align = 'center') {
  X.save();
  if (size <= 9.5) { small(text, x, y, Math.max(13.5, size * 2.45), color, align, outline); X.restore(); return; }          // the pixel font cannot be read that small
  text = apart(text);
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
