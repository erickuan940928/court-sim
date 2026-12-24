// 半寫實人物模型建置工具
// 來源：Microsoft Rocketbox（MIT 授權，Copyright (c) 2020 Microsoft），成品必須附上授權聲明（本工具會自動寫出）。
// 用法：
//   npm i -D fbx2gltf @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
//   node tools/build-models.mjs                 全部建置（已存在的檔案會跳過）
//   node tools/build-models.mjs --only judge_a  只做一個角色
//   node tools/build-models.mjs --force         角色與動作全部重做，並移除 cast.json 裡已經沒有的舊檔
//   node tools/build-models.mjs --anims         只做動作（可加 --force）
// 法袍的形狀在 robe.mjs，髮色、瞳色、服裝改色在 looks.mjs，每個角色的設定在 cast.json。
// 產出：public/models/hi/*.glb（1024 貼圖，電腦）、public/models/lo/*.glb（512 貼圖，手機）、public/models/anim/*.glb
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { prune, dedup, weld, resample, meshopt } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp'; import { addRobe } from './robe.mjs'; import { restyle } from './looks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), CACHE = path.join(ROOT, '.cache/rocketbox'), OUT = path.join(ROOT, 'public/models');
const RAW = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/', ANIM = ['static', 'xy', 'xyz'].map(k => `Assets/Animations/all_animations_max_motextr_${k}/`);   // 走路、起立、坐下在後兩個資料夾
const cast = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/cast.json'), 'utf8')), args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null, animsOnly = args.includes('--anims'), force = args.includes('--force');
const FBX = path.join(path.dirname(createRequire(import.meta.url).resolve('fbx2gltf/package.json')), 'bin', { linux: 'Linux/FBX2glTF', darwin: 'Darwin/FBX2glTF', win32: 'Windows_NT/FBX2glTF.exe' }[process.platform]);
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const d of ['hi', 'lo', 'anim']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

async function get(rel) {                                  // 下載並快取；404 回傳 null
  const f = path.join(CACHE, rel); if (fs.existsSync(f)) return f;
  const r = await fetch(RAW + rel.split('/').map(encodeURIComponent).join('/')); if (r.status === 404) return null; if (!r.ok) throw new Error(`下載失敗 ${r.status} ${rel}`);
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); return f;
}
function toGlb(fbx) { const o = fbx.replace(/\.fbx$/, ''); if (!fs.existsSync(o + '.glb')) { if (process.platform !== 'win32') fs.chmodSync(FBX, 0o755); const r = spawnSync(FBX, ['--binary', '-i', fbx, '-o', o], { encoding: 'utf8' }); if (!fs.existsSync(o + '.glb')) throw new Error('FBX2glTF 失敗：' + fbx + '\n' + r.stderr); } return o + '.glb'; }
function tga(file) {                                       // 支援未壓縮與 RLE 的 24/32 位元 TGA
  const b = fs.readFileSync(file), t = b[2], w = b.readUInt16LE(12), h = b.readUInt16LE(14), n = b[16] / 8, top = (b[17] & 0x20) !== 0, o = Buffer.alloc(w * h * 4); let p = 18 + b[0], i = 0;
  if (t !== 2 && t !== 10) throw new Error(`${file}：不支援的 TGA 類型 ${t}`);
  const put = q => { const y = Math.floor(i / w), k = ((top ? y : h - 1 - y) * w + i % w) * 4; o[k] = b[q + 2]; o[k + 1] = b[q + 1]; o[k + 2] = b[q]; o[k + 3] = n === 4 ? b[q + 3] : 255; i++; };
  while (i < w * h) { if (t === 2) { put(p); p += n; } else { const c = b[p++], m = (c & 127) + 1; if (c & 128) { for (let k = 0; k < m; k++) put(p); p += n; } else for (let k = 0; k < m; k++) { put(p); p += n; } } }
  return sharp(o, { raw: { width: w, height: h, channels: 4 } });
}

async function avatar(id, { src, robe, collar, look = {} }) {
  if (!force && ['hi', 'lo'].every(q => fs.existsSync(path.join(OUT, q, id + '.glb')))) return console.log(`略過 ${id}（已存在）`);
  const name = src.split('/')[1], dir = `Assets/Avatars/${src}/`, fbx = await get(`${dir}Export/${name}.fbx`); if (!fbx) throw new Error('找不到模型 ' + src);
  const glb = toGlb(fbx), probe = await io.read(glb), prefix = probe.getRoot().listMaterials().map(m => m.getName().match(/^([a-z]+\d+)_/i)?.[1]).find(Boolean), T = {};
  const partOf = m => m.getName().replace(/^[a-z]+\d+_/i, '').toLowerCase(), parts = [...new Set(probe.getRoot().listMaterials().map(partOf))];   // body、head、opacity，有的角色另有 glasses、equipment
  for (const part of parts) for (const k of ['color', 'normal']) T[part + k] = await get(`${dir}Textures/${prefix}_${part}_${k}.tga`);
  for (const [q, S] of [['hi', 1024], ['lo', 512]]) {
    const doc = await io.read(glb), root = doc.getRoot(); doc.createExtension(EXTTextureWebP).setRequired(true);
    const tex = async (part, k, s, alpha) => { const f = T[part + k]; if (!f) return null; let im = tga(f).resize(s, s); if (k === 'color') im = await restyle(im, part, look); if (!alpha) im = im.removeAlpha(); return doc.createTexture(`${part}_${k}`).setMimeType('image/webp').setImage(await im.webp({ quality: k === 'normal' ? 90 : 82 }).toBuffer()); };
    for (const m of root.listMaterials()) {
      const part = partOf(m), clear = part === 'opacity'; m.setName(part); if (!T[part + 'color']) { m.setBaseColorTexture(null).setBaseColorFactor([0.02, 0.018, 0.016, 1]).setMetallicFactor(0).setRoughnessFactor(0.4).setEmissiveFactor([0, 0, 0]).setNormalTexture(null).setDoubleSided(true); continue; }
      m.setBaseColorTexture(await tex(part, 'color', part === 'equipment' ? S / 2 : S, clear)).setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(part === 'head' ? 0.6 : 0.8).setEmissiveFactor([0, 0, 0]).setEmissiveTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null);
      if (clear) m.setAlphaMode('MASK').setAlphaCutoff(0.4).setDoubleSided(true).setNormalTexture(null); else m.setAlphaMode('OPAQUE').setNormalTexture(await tex(part, 'normal', S / 2, false));
    }
    for (const p of root.listMeshes().flatMap(m => m.listPrimitives())) if (p.getMaterial()?.getName() === 'glasses') {   // 拿掉鏡片，只留鏡框
      const ix = p.getIndices().getArray(), P = i => p.getAttribute('POSITION').getElement(i, []), keep = []; for (let q = 0; q < ix.length; q += 3) { const [a, b, c] = [P(ix[q]), P(ix[q + 1]), P(ix[q + 2])], e = Math.min(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]), Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2])); if (e < 0.0055) keep.push(ix[q], ix[q + 1], ix[q + 2]); }
      p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(keep)).setBuffer(root.listBuffers()[0]));
    }
    for (const m of root.listMeshes()) for (const p of m.listPrimitives()) if (look.drop?.includes(p.getMaterial()?.getName())) m.removePrimitive(p);
    if (robe) addRobe(doc, { collar }); root.listAnimations().forEach(a => a.dispose());
    await doc.transform(prune(), dedup(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(path.join(OUT, q, id + '.glb'), doc);
  }
  console.log(`完成 ${id}：電腦版 ${fs.statSync(path.join(OUT, 'hi', id + '.glb')).size >> 10} KB，手機版 ${fs.statSync(path.join(OUT, 'lo', id + '.glb')).size >> 10} KB`);
}

const CUT = { m_sit_stand_up_chair_01: [0.6, 2.2], f_sit_stand_up_chair_01: [1.3, 3.2], m_sit_down_chair_01: [0.1, 1.7], f_sit_down_chair_01: [1.1, 3.1] };   // 起立、坐下只留身體真正在動的那一段（秒）
const SKIP = /Nub|Footsteps|Helper|EyeBlink/;                // 不要的節點。眨眼由遊戲程式控制，動作檔裡原有的眨眼拿掉，免得兩個疊在一起
const MAXT = 12;                                            // 每段動作最多留 12 秒；待機類用 LoopPingPong 循環就不會跳格
async function anim(name) {
  const o = path.join(OUT, 'anim', name + '.glb'); if (!force && fs.existsSync(o)) return; let fbx = null; for (const d of ANIM) if ((fbx = await get(`${d}${name}.max.fbx`))) break; if (!fbx) return console.log(`（沒有 ${name}，略過）`);
  const doc = await io.read(toGlb(fbx)), root = doc.getRoot();
  for (const a of root.listAnimations()) { a.setName(name); for (const c of a.listChannels()) if (SKIP.test(c.getTargetNode()?.getName() || '') || c.getTargetPath() === 'scale') c.dispose();
    const buf = root.listBuffers()[0], acc = (type, v) => doc.createAccessor().setType(type).setArray(new Float32Array(v)).setBuffer(buf), has = new Set(a.listChannels().map(c => c.getTargetNode()?.getName() + c.getTargetPath()));
    for (const n of root.listNodes()) for (const [k, type, v] of [['rotation', 'VEC4', n.getRotation()], ['translation', 'VEC3', n.getTranslation()]]) if (/^Bip01/.test(n.getName()) && !SKIP.test(n.getName()) && !has.has(n.getName() + k)) {   // 轉檔程式會省略整段不動的骨頭，要補回固定姿勢，否則那根骨頭會沿用站姿（坐姿前傾、腳穿進地板、手指變形）
      const s = doc.createAnimationSampler().setInput(acc('SCALAR', [0])).setOutput(acc(type, v)); a.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(n).setTargetPath(k).setSampler(s)); }
    const hip = a.listChannels().find(c => c.getTargetNode()?.getName() === 'Bip01' && c.getTargetPath() === 'translation').getSampler().getOutput(), table = /sit_table/.test(name), still = /sit_stand_up|sit_down|walk/.test(name);   // 骨盆位置：x 左右、y 高低、z 前後
    if (table || still) hip.setArray(Float32Array.from(hip.getArray(), (v, i) => i % 3 === 1 ? v + (table ? 0.015 : 0) : still ? 0 : v));   // 桌邊坐姿抬高 1.5 公分配合 0.75 的桌面；起立、坐下、走路改成原地，由程式移動人物
    const [from, to] = CUT[name] || [0, MAXT];
    for (const s of a.listSamplers()) { const t = s.getInput().getArray(), v = s.getOutput(), e = v.getElementSize(); if (t.length < 2) continue; const i = Math.max(0, t.findIndex(x => x >= from)); let n = t.findIndex(x => x > to); if (n < 0) n = t.length; s.setInput(acc('SCALAR', t.slice(i, n).map(x => x - t[i]))).setOutput(acc(v.getType(), v.getArray().slice(i * e, n * e))); } }
  await doc.transform(resample({ tolerance: 0.0005 }), prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(o, doc); console.log(`動作 ${name}：${fs.statSync(o).size >> 10} KB`);
}

if (!animsOnly) for (const [id, c] of Object.entries(cast.avatars)) if (!only || only === id) await avatar(id, c);
if (!only) { const [both, male] = Object.values(cast.animations); for (const a of both) for (const s of ['m_', 'f_']) await anim(s + a); for (const a of male) await anim('m_' + a); }
if (force && !only) {                                       // 移除已經不用的舊檔
  const [both, male] = Object.values(cast.animations), keep = { hi: Object.keys(cast.avatars), lo: Object.keys(cast.avatars), anim: [...both.flatMap(a => ['m_' + a, 'f_' + a]), ...male.map(a => 'm_' + a)] };
  for (const [d, names] of Object.entries(keep)) for (const f of fs.readdirSync(path.join(OUT, d))) if (f.endsWith('.glb') && !names.includes(f.slice(0, -4))) { fs.unlinkSync(path.join(OUT, d, f)); console.log('移除舊檔 ' + d + '/' + f); }
}
const lic = await get('LICENSE.md'); if (lic) fs.copyFileSync(lic, path.join(OUT, 'LICENSE-Rocketbox.md')); console.log('全部完成。授權聲明：public/models/LICENSE-Rocketbox.md');
