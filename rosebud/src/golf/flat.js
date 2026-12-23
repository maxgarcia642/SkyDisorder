/**
 * SkyDisorder golf — the hole from above, for browsers without WebGL. Same interface as GolfView, so nobody else has to care.
 */
const GolfFlat = (() => {
  const PX = 3;                                                          // pixels a metre in the painted ground
  function create({ small = false } = {}) {
    const canvas = document.createElement('canvas'), x = canvas.getContext('2d'), px = small ? 2 : PX;
    const self = { canvas, flat: true, ready: false, lost: false, hole: null, scale: 1, cheer: 0, camera: { x: 0, y: -7, z: 3, yaw: 0, pitch: -0.1, fov: 0.8, span: 100 } };
    let ground = null, box = null, around = null, far = null, look = { x: 0, y: 0, sy: 0, cy: 1, k: 3, w: 750, h: 560 };
    self.pieces = (hole) => [
      () => { self.hole = hole; self.ready = false; box = GolfMap.whole(hole); far = { x: box.x - 260, y: box.y - 260, w: box.w + 520, h: box.h + 520 }; around = GolfMap.paint(hole, far, Math.round(far.w * 0.7), Math.round(far.h * 0.7), { plain: true }); },
      () => { ground = GolfMap.paint(hole, box, Math.round(box.w * px), Math.round(box.h * px), { shade: true, trees: true }); self.ready = true; },
    ];
    self.show = (hole) => { for (const piece of self.pieces(hole)) piece(); };
    self.focus = () => {};
    self.look = (w, h) => {
      const c = self.camera, sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), lead = c.back || 8, k = clamp((h * 0.62) / Math.max(4, c.span || 60), 0.8, 34);
      look = { x: c.x + sy * lead, y: c.y + cy * lead, sy, cy, k, w, h };
    };
    self.project = (px_, py_, z, out = {}) => {
      const dx = px_ - look.x, dy = py_ - look.y, up = self.hole ? Math.max(0, z - self.hole.heightAt(px_, py_)) : 0;
      out.x = look.w / 2 + (dx * look.cy - dy * look.sy) * look.k; out.y = look.h * 0.78 - (dx * look.sy + dy * look.cy) * look.k - up * look.k * 0.8; out.k = Math.max(look.k, 9); out.d = 20; return out;
    };
    self.ground = (mx, my) => { const u = (mx - look.w / 2) / look.k, v = (look.h * 0.78 - my) / look.k; return { x: look.x + u * look.cy + v * look.sy, y: look.y - u * look.sy + v * look.cy }; };
    self.hidden = () => false;
    self.render = (w, h) => {
      self.look(w, h); if (!self.ready) return false; const s = self.scale; if (canvas.width !== Math.round(w * s)) { canvas.width = Math.round(w * s); canvas.height = Math.round(h * s); }
      x.setTransform(s, 0, 0, s, 0, 0); x.fillStyle = self.hole.style.rough[1]; x.fillRect(0, 0, w, h);
      x.translate(w / 2, h * 0.78); x.scale(look.k, look.k); x.transform(look.cy, -look.sy, look.sy, look.cy, 0, 0); x.scale(1, -1); x.translate(-look.x, -look.y); x.imageSmoothingEnabled = true;
      for (const [b, picture] of [[far, around], [box, ground]]) { x.save(); x.translate(b.x, b.y + b.h); x.scale(b.w / picture.width, -b.h / picture.height); x.drawImage(picture, 0, 0); x.restore(); }
      return true;
    };
    return self;
  }
  return { create };
})();
