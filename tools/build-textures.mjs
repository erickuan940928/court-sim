// 貼圖：node tools/build-textures.mjs。從 Poly Haven（CC0）下載 1k 原檔，轉成 1024（hi）與 512（lo）WebP。
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.join(root, '.cache/textures');
const NAMES = ['oak_veneer_01', 'american_walnut_veneer', 'beige_wall_001', 'marble_01', 'fabric_leather_01'];
const MAPS = { diff: 80, nor_gl: 82, rough: 70 };
const SIZES = { hi: 1024, lo: 512 };

await fs.mkdir(cache, { recursive: true });
const total = { hi: 0, lo: 0 };
for (const tier of Object.keys(SIZES)) await fs.mkdir(path.join(root, 'public/textures', tier), { recursive: true });

// 牆的原檔顏色不是乳白，遊戲裡直接用底色，所以不轉它的 diff
const wanted = (name, map) => !(name === 'beige_wall_001' && map === 'diff');
await Promise.all(NAMES.flatMap((name) => Object.entries(MAPS).filter(([map]) => wanted(name, map)).map(async ([map, quality]) => {
  const src = path.join(cache, `${name}_${map}.jpg`);
  try {
    await fs.access(src);
  } catch {
    const r = await fetch(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${name}/${name}_${map}_1k.jpg`);
    if (!r.ok) throw new Error(`${name}_${map}：${r.status}`);
    await fs.writeFile(src, Buffer.from(await r.arrayBuffer()));
  }
  for (const [tier, size] of Object.entries(SIZES)) {
    const { size: bytes } = await sharp(src).resize(size, size)
      .webp({ quality: tier === 'hi' ? quality : quality - 8, smartSubsample: map === 'nor_gl' })
      .toFile(path.join(root, 'public/textures', tier, `${name}_${map}.webp`));
    total[tier] += bytes;
  }
})));
for (const [tier, bytes] of Object.entries(total)) console.log(tier, (bytes / 1e6).toFixed(2), 'MB');
if (total.hi > 5e6 || total.lo > 1.5e6) throw new Error('貼圖超過大小上限');
