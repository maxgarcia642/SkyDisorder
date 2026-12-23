// SkyDisorder — The page: the canvas, the scan lines and the frame around it.

const G = document.getElementById('game');
const FILE_INPUT = document.getElementById('repoUpload');
const W = 750;
const H = 560;

const C = document.createElement('canvas');
// Fix #15 — DPR-aware canvas scaling for crisp rendering on high-DPI displays
const DPR = Math.min(window.devicePixelRatio || 1, 3); // cap at 3x for perf
C.width = W * DPR;
C.height = H * DPR;
C.style.cssText = 'width:100%;border-radius:8px;display:block;image-rendering:pixelated;background:#0a3d0a;cursor:pointer;position:relative;z-index:1;';
G.appendChild(C);
const X = C.getContext('2d');
X.scale(DPR, DPR);

const SCAN = document.createElement('div');
SCAN.style.cssText = 'position:absolute;top:14px;left:14px;right:14px;bottom:14px;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0px,transparent 2px,rgba(0,0,0,0.10) 2px,rgba(0,0,0,0.10) 4px);border-radius:8px;z-index:10;';
G.appendChild(SCAN);
const CRT = document.createElement('div');
CRT.style.cssText = 'position:absolute;top:14px;left:14px;right:14px;bottom:14px;pointer-events:none;box-shadow:inset 0 0 90px rgba(0,0,0,0.55),inset 0 0 25px rgba(0,255,100,0.03);border-radius:8px;z-index:11;';
G.appendChild(CRT);
const BEZ = document.createElement('div');
BEZ.style.cssText = 'position:absolute;top:0;left:0;right:0;bottom:0;border:14px solid #2a1a30;border-radius:20px;background:linear-gradient(180deg,#3d2045 0%,#1a0d1a 100%);box-shadow:inset 0 2px 0 #5a3060,inset 0 -2px 0 #0a050a,0 0 30px rgba(0,0,0,0.9);pointer-events:none;z-index:0;';
G.insertBefore(BEZ, G.firstChild);
