// SkyDisorder — The picture behind the menu, the pause and the end of a run: the world's own sky over its own grass.

const BACKDROP = { key: '', grass: null, feud: null, heat: null };

/** Fill a box with a picture, cut at the edges rather than squeezed. slide: −1 … 1 moves the cut sideways. The lowest strip stays out: one of the pictures has a caption there. */
function drawCover(img, x, y, w, h, slide = 0) {
  const all = img.naturalHeight * 0.94, k = Math.max(w / img.naturalWidth, h / all), wide = w / k, high = h / k;
  X.drawImage(img, (img.naturalWidth - wide) / 2 * (1 + slide), (all - high) / 2, wide, high, x, y, w, h);
}

function drawBackground() {
  if (st.settings.contrast) { X.fillStyle = '#000'; X.fillRect(0, 0, W, H); return; }                                     // with HIGH CONTRAST nothing stands behind the words
  if ((st.runActive || st.screen !== 'menu') && hasBloodFeud()) {                                                        // somebody in Quillhaven has declared a feud
    const hell = loadSprite('assets/bg_blood_feud.webp');
    if (hell.complete && hell.naturalWidth) { drawCover(hell, 0, 0, W, H,  Math.sin(st.time * 0.08) * 0.5); if (!st.settings.calm) { X.fillStyle = `rgba(255,40,0,${(0.05 + Math.sin(st.time * 2) * 0.04).toFixed(3)})`; X.fillRect(0, 0, W, H); } return; }
  }
  const world = getWorld(), style = GolfCourse.STYLES[world.id] || GolfCourse.STYLES[1], sky = loadSprite(style.sky), line = 330;
  if (BACKDROP.key !== world.id) {
    const air = X.createLinearGradient(0, 0, 0, line), grass = X.createLinearGradient(0, line, 0, H); air.addColorStop(0, world.sky[0]); air.addColorStop(1, world.sky[1]); grass.addColorStop(0, style.fairway[0]); grass.addColorStop(0.25, style.rough[0]); grass.addColorStop(1, '#0b1410'); Object.assign(BACKDROP, { key: world.id, air, grass });
  }
  X.fillStyle = BACKDROP.air; X.fillRect(0, 0, W, line); if (sky.complete && sky.naturalWidth) { drawCover(sky, 0, 0, W, H,  Math.sin(st.time * 0.05) * 0.8); return; }
  X.fillStyle = BACKDROP.grass; X.fillRect(0, line, W, H - line); X.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) { const x = (100 + i * 210 + st.time * 6) % (W + 160) - 80; X.beginPath(); X.ellipse(x, 56 + (i % 2) * 34, 54, 13, 0, 0, 7); X.fill(); }
}
