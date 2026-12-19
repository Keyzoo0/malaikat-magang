// Mencetak semua gambar SVG jadi lembar tekstur: tepi putih hasil guntingan + ketebalan karton.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import fs from 'node:fs';
import { buka } from './browser.mjs';
import { DEFS } from '../art/kit.mjs';
import { people } from '../art/people.mjs';
import { props, set } from '../art/props.mjs';
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${f}`).toString('base64')}`;
const FACE = `<style>@font-face{font-family:Chango;src:url(${font('chango/files/chango-latin-400-normal.woff2')})}@font-face{font-family:Mali;font-weight:600 700;src:url(${font('mali/files/mali-latin-700-normal.woff2')})}</style>`;
const SIZE = 2048;
function pack(defs, scale) { // susun rak: yang tinggi dulu
  const list = Object.entries(defs).map(([k, s]) => { const m = s.border + 5; return { k, s, m, w: Math.ceil((s.w + m * 2) * scale), h: Math.ceil((s.h + m * 2) * scale) }; }).sort((a, b) => b.h - a.h);
  let x = 2, y = 2, row = 0;
  for (const i of list) { if (x + i.w + 2 > SIZE) { x = 2; y += row + 3; row = 0; } i.x = x; i.y = y; x += i.w + 3; row = Math.max(row, i.h); }
  const h = y + row + 2; if (h > SIZE) throw new Error(`lembar penuh: ${h}`);
  return { list, h: Math.ceil(h / 128) * 128, used: h };
}
const sheets = { boneka: pack({ ...people, ...props }, 1), latar: pack(set, 0.8) };
const scales = { boneka: 1, latar: 0.8 };
const b = await buka();
const page = await b.newPage();
const meta = {};
fs.mkdirSync('public', { recursive: true });
for (const [name, { list, h, used }] of Object.entries(sheets)) {
  const sc = scales[name];
  const items = list.map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h, b: i.s.border * sc, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${i.w}" height="${i.h}" viewBox="${-i.m} ${-i.m} ${i.w / sc} ${i.h / sc}">${FACE}${DEFS}${i.s.body}</svg>` }));
  const url = await page.evaluate(async (items, W, H) => {
    const cv = new OffscreenCanvas(W, H), c = cv.getContext('2d');
    const load = (svg) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('svg rusak: ' + svg.slice(-300))); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    for (const it of items) {
      const im = await load(it.svg); await new Promise((r) => setTimeout(r, 12));
      const t = new OffscreenCanvas(it.w, it.h), d = t.getContext('2d');
      const tint = (col) => { d.globalCompositeOperation = 'source-in'; d.fillStyle = col; d.fillRect(0, 0, it.w, it.h); d.globalCompositeOperation = 'source-over'; };
      if (it.b > 0) { for (let a = 0; a < 40; a++) d.drawImage(im, Math.cos(a / 40 * 6.2832) * it.b, Math.sin(a / 40 * 6.2832) * it.b); d.drawImage(im, 0, 0); tint('#B98A52'); c.drawImage(t, it.x + 2, it.y + 3); tint('#FFFDF6'); c.drawImage(t, it.x, it.y); }
      c.drawImage(im, it.x, it.y);
    }
    const blob = await cv.convertToBlob({ type: 'image/webp', quality: 0.9 });
    return await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
  }, items, SIZE, h);
  fs.writeFileSync(`public/${name}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  for (const i of list) meta[i.k] = [name === 'boneka' ? 0 : 1, i.x, i.y, i.w, i.h, +((i.s.px + i.m) * sc).toFixed(1), +((i.s.py + i.m) * sc).toFixed(1)];
  console.log(name, `${list.length} gambar, lembar ${SIZE}x${h} (terpakai ${used}), ${Math.round(fs.statSync(`public/${name}.webp`).size / 1024)} KB`);
}
await b.close();
fs.writeFileSync('src/atlas.ts', `// Dibuat otomatis oleh tools/art.mjs. Jangan diubah manual.\n// [lembar, x, y, lebar, tinggi, sumbuX, sumbuY]\nexport const PX = [140, 112] as const; // piksel per meter tiap lembar\nexport const SHEET = ${JSON.stringify(Object.values(sheets).map((s) => [SIZE, s.h]))} as const; // ukuran tiap lembar\nexport const ATLAS = ${JSON.stringify(meta)} as Record<string, [number, number, number, number, number, number, number]>;\n`);
