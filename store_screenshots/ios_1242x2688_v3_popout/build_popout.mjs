// SpookyAI store screenshots with pop-out cards (in the style of market-pulse).
// Starts from the EXISTING v2 images (../ios_1242x2688_v2/*.png). Each image's most important
// area is cropped from the same image, enlarged, and lifted back over its original spot as a
// tilted card with an orange frame, so it overflows the phone/card edges.
// Run: node store_screenshots/ios_1242x2688_v3_popout/build_popout.mjs
// Crop coordinates (x/y/w/h) are in the 1242×2688 source-image pixel space.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, '../ios_1242x2688_v2');
const TMP = path.join(HERE, '.tmp');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1242, H = 2688;
const OUT = [1206, 2622]; // store output size (iPhone 6.3"); a shot can override it with `out`
fs.mkdirSync(TMP, { recursive: true });

const img = (n) => pathToFileURL(path.join(SRC, `${n}.png`)).href;

// Enlarges the (x,y,w,h) region by z, centred on its original spot (shifted by dx,dy).
// Cards that would run past the canvas edge are pulled back inside.
const pop = (shot, { x, y, w, h, z = 1.3, rot = 0, dx = 0, dy = 0, r = 40 }) => {
  const cw = w * z, ch = h * z;
  let left = x + w / 2 + dx - cw / 2;
  left = Math.max(18, Math.min(W - 18 - cw, left));
  const top = y + h / 2 + dy - ch / 2;
  return `<div class="pop" style="left:${left}px;top:${top}px;width:${cw}px;height:${ch}px;border-radius:${r}px;transform:rotate(${rot}deg);
    background-image:url(${img(shot)});background-size:${W * z}px auto;background-position:${-x * z}px ${-y * z}px"></div>`;
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#0F0B1A}
.base{position:absolute;inset:0;width:${W}px;height:${H}px}
.pop{position:absolute;z-index:8;border:5px solid #FF9A1F;background-repeat:no-repeat;background-color:#140f22;
 box-shadow:0 46px 110px rgba(0,0,0,.72),0 0 0 12px rgba(255,154,31,.16),0 0 140px rgba(255,106,0,.5),0 0 220px rgba(178,90,255,.28)}
`;

const shots = [
  { file: 'spookyai_ios_1', pops: [
    // "Text to Image • Selfie Art • Photo to Video" feature line
    { x: 130, y: 2405, w: 982, h: 110, z: 1.14, rot: -1.5, r: 999 },
  ] },
  { file: 'spookyai_ios_2', pops: [
    // LIVE world labels: Halloween and Christmas
    { x: 70, y: 1385, w: 530, h: 185, z: 1.15, rot: -2.5, dx: -40, dy: -20 },
    { x: 642, y: 1385, w: 530, h: 185, z: 1.15, rot: 2.5, dx: 30, dy: -20 },
    // First row of upcoming worlds
    { x: 70, y: 1620, w: 1102, h: 250, z: 1.08, rot: 1.5, dy: 30 },
  ] },
  { file: 'spookyai_ios_3', pops: [
    // Season tabs
    { x: 300, y: 1218, w: 690, h: 84, z: 1.4, rot: -2, dx: 40, r: 999 },
    // PRO style card
    { x: 309, y: 1335, w: 300, h: 396, z: 1.38, rot: -4, dx: -170, dy: 120 },
    // FREE style card
    { x: 633, y: 1761, w: 300, h: 393, z: 1.38, rot: 4, dx: 180, dy: 20 },
  ] },
  { file: 'spookyai_ios_4', pops: [
    // "Vampire Noble" and "Winter Royal" result labels
    { x: 90, y: 2195, w: 315, h: 95, z: 1.6, rot: -3, dx: 30, dy: -40, r: 999 },
    { x: 645, y: 2185, w: 285, h: 95, z: 1.6, rot: 3, dx: 120, dy: -40, r: 999 },
  ] },
  { file: 'spookyai_ios_5', pops: [
    // Save / Share actions under the video
    { x: 339, y: 2430, w: 562, h: 110, z: 1.42, rot: -2, dy: -30, r: 46 },
    // Prompt input card
    { x: 80, y: 948, w: 1082, h: 178, z: 1.08, rot: -1.5, r: 46 },
  ] },
  { file: 'spookyai_ios_trends', pops: [
    // "What everyone is creating right now · LIVE"
    { x: 290, y: 1086, w: 660, h: 126, z: 1.38, rot: -2, dx: 10, dy: -10 },
    // "Try it now" button
    { x: 330, y: 1946, w: 540, h: 96, z: 1.38, rot: 2, dx: -40, dy: 10, r: 999 },
  ] },
];

for (const s of shots) {
  // out: different output size; scale to fit the height and centre (sides are trimmed by a few px).
  const [OW, OH] = s.out || OUT;
  const k = OH / H;
  const fit = `html,body{width:${OW}px;height:${OH}px}.stage{transform:translateX(${(OW - W * k) / 2}px) scale(${k})}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}.stage{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}${fit}</style></head><body><div class="stage">
<img class="base" src="${img(s.file)}">
${s.pops.map((p) => pop(s.file, p)).join('\n')}
</div></body></html>`;
  const htmlPath = path.join(TMP, `${s.file}.html`);
  fs.writeFileSync(htmlPath, html);
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${OW},${OH}`, '--virtual-time-budget=3000', '--allow-file-access-from-files',
    `--screenshot=${path.join(HERE, s.file + '.png')}`, pathToFileURL(htmlPath).href,
  ], { stdio: 'ignore' });
  console.log('✓', s.file);
}
fs.rmSync(TMP, { recursive: true, force: true });
