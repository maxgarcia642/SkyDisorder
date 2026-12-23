// SkyDisorder — The page: the canvas, the scan lines and the frame around it.

const G = document.getElementById('game');
const FILE_INPUT = document.getElementById('repoUpload');
/** Everything is drawn in these units, however large the canvas is on the screen. */
const W = 750;
const H = 560;

const C = document.createElement('canvas');
C.style.cssText = 'width:100%;border-radius:8px;display:block;background:#0a0012;cursor:pointer;position:relative;z-index:1;touch-action:none;';
G.appendChild(C);
const X = C.getContext('2d');

/** Give the canvas as many pixels as it covers on the screen, so that text stays sharp at every size. */
function fitCanvas() {
  const k = Math.max(1, Math.min(2.5, (C.clientWidth || W) / W * (window.devicePixelRatio || 1))), w = Math.round(W * k), h = Math.round(H * k);
  if (C.width !== w || C.height !== h) { C.width = w; C.height = h; }
  X.setTransform(w / W, 0, 0, h / H, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);
if (window.ResizeObserver) new ResizeObserver(fitCanvas).observe(C);

const SCAN = document.createElement('div');
SCAN.style.cssText = 'position:absolute;inset:var(--bezel,14px);pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0px,transparent 2px,rgba(0,0,0,0.07) 2px,rgba(0,0,0,0.07) 4px);border-radius:8px;z-index:10;';
G.appendChild(SCAN);
const CRT = document.createElement('div');
CRT.style.cssText = 'position:absolute;inset:var(--bezel,14px);pointer-events:none;box-shadow:inset 0 0 60px rgba(0,0,0,0.38);border-radius:8px;z-index:11;';
G.appendChild(CRT);
const BEZ = document.createElement('div');
BEZ.style.cssText = 'position:absolute;inset:0;border:var(--bezel,14px) solid #2a1a30;border-radius:20px;background:linear-gradient(180deg,#3d2045 0%,#1a0d1a 100%);box-shadow:inset 0 2px 0 #5a3060,inset 0 -2px 0 #0a050a,0 0 30px rgba(0,0,0,0.9);pointer-events:none;z-index:0;';
G.insertBefore(BEZ, G.firstChild);
