// 半寫實人物模型建置工具
// 來源：Microsoft Rocketbox（MIT 授權，Copyright (c) 2020 Microsoft），成品必須附上授權聲明（本工具會自動寫出）。
// 用法：
//   npm i -D fbx2gltf @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
//   node tools/build-models.mjs                 全部建置（已存在的檔案會跳過）
//   node tools/build-models.mjs --only judge_a  只做一個角色
//   node tools/build-models.mjs --anims         只做動作
// 產出：public/models/hi/*.glb（1024 貼圖，電腦）、public/models/lo/*.glb（512 貼圖，手機）、public/models/anim/*.glb
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { prune, dedup, weld, resample, meshopt } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), CACHE = path.join(ROOT, '.cache/rocketbox'), OUT = path.join(ROOT, 'public/models');
const RAW = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/', ANIM = ['static', 'xy', 'xyz'].map(k => `Assets/Animations/all_animations_max_motextr_${k}/`);   // 走路、起立、坐下在後兩個資料夾
const cast = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/cast.json'), 'utf8')), args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null, animsOnly = args.includes('--anims');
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

// ---------- 法袍：由身體網格外擴，跟著骨架動；_ROBE = (鑲邊座標, 領口座標) ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function bindPos(m) { const [a, b, c, , e, f, g, , i, j, k, , x, y, z] = m, d = a * (f * k - g * j) - b * (e * k - g * i) + c * (e * j - f * i), R = [(f * k - g * j) / d, (c * j - b * k) / d, (b * g - c * f) / d, (g * i - e * k) / d, (a * k - c * i) / d, (c * e - a * g) / d, (e * j - f * i) / d, (b * i - a * j) / d, (a * f - b * e) / d]; return [-(x * R[0] + y * R[3] + z * R[6]), -(x * R[1] + y * R[4] + z * R[7]), -(x * R[2] + y * R[5] + z * R[8])]; }
function addRobe(doc) {                                    // 綁定姿勢：Z 向上、-Y 為正面、單位公尺
  const root = doc.getRoot(), mesh = root.listMeshes()[0], skin = root.listSkins()[0], names = skin.listJoints().map(j => j.getName()), ibm = skin.getInverseBindMatrices(), B = {}; names.forEach((n, i) => B[n] = bindPos(ibm.getElement(i, [])));
  const body = mesh.listPrimitives().find(p => p.getMaterial().getName().includes('body')), A = k => body.getAttribute(k), n = A('POSITION').getCount(), idx = body.getIndices().getArray(), P = [], N = [], JN = [], W = [], kind = [];
  for (let i = 0; i < n; i++) { P.push(A('POSITION').getElement(i, [])); N.push(A('NORMAL').getElement(i, [])); const j = A('JOINTS_0').getElement(i, []), w = A('WEIGHTS_0').getElement(i, []); JN.push(j); W.push(w); const top = names[j[w.indexOf(Math.max(...w))]]; kind.push(/UpperArm|Forearm/.test(top) ? 'arm' : /Clavicle|Spine|Pelvis|Neck$/.test(top) ? 'torso' : 'x'); }
  const neckZ = B['Bip01 Neck'][2], hipZ = B['Bip01 Pelvis'][2], vBot = neckZ - 0.27, TRIM = 0.115;   // 鑲邊約 12 公分
  const pos = [], rob = [], jnt = [], wgt = [], map = new Map(), vEdge = z => z <= vBot ? 0 : (z - vBot) * 0.36;
  function vert(i) {
    if (map.has(i)) return map.get(i); const p = P[i], nn = N[i]; let q, t, v = 1;
    if (kind[i] === 'arm') {
      const s = p[0] > 0 ? 'L' : 'R', S = B[`Bip01 ${s} UpperArm`], E = B[`Bip01 ${s} Forearm`], H = B[`Bip01 ${s} Hand`], l1 = len(sub(E, S)), l2 = len(sub(H, E)), proj = (a, b) => { const d = sub(b, a), k = clamp(dot(sub(p, a), d) / dot(d, d), -0.3, 1.1); return [k, add(a, mul(d, k))]; };
      const [k1, c1] = proj(S, E), [k2, c2] = proj(E, H), fore = len(sub(p, c2)) < len(sub(p, c1)) || k1 >= 1, c = fore ? c2 : c1, along = fore ? l1 + k2 * l2 : k1 * l1, f = clamp(along / (l1 + l2)), r = sub(p, c), down = clamp(-r[2] / 0.05);
      q = add(add(c, mul(r, lerp(1.18, 1.75, f * f) + 0.45 * down * f * f)), mul(nn, 0.012)); t = (l1 + l2 - along) / TRIM;
    } else { const front = p[1] < 0; q = add(p, mul(nn, 0.02)); q[0] *= 1.03; const e = vEdge(p[2]); t = front ? (Math.abs(p[0]) - e) / TRIM : 3; v = front ? (Math.abs(p[0]) - e) / 0.05 : 1; if (!front && p[2] > neckZ - 0.10) t = Math.min(t, Math.max(0, neckZ + 0.03 - p[2]) / 0.10); }
    const id = pos.length / 3; pos.push(...q); rob.push(t, v); jnt.push(...JN[i]); wgt.push(...W[i]); map.set(i, id); return id;
  }
  const out = []; for (let k = 0; k < idx.length; k += 3) { const T = [idx[k], idx[k + 1], idx[k + 2]]; if (T.some(i => kind[i] === 'x') || T.every(i => P[i][2] < hipZ + 0.10 && kind[i] === 'torso')) continue; out.push(...T.map(vert)); }
  const M = 32, R = 8, z0 = hipZ + 0.15, z1 = 0.30, base = pos.length / 3, prof = [], ji = s => names.indexOf(s);     // 下襬
  for (let a = 0; a < M; a++) { const th = a / M * 2 * Math.PI, d = [Math.sin(th), -Math.cos(th)]; let m = 0; for (let i = 0; i < n; i++) if (kind[i] === 'torso' && P[i][2] > hipZ + 0.04 && P[i][2] < hipZ + 0.18) m = Math.max(m, P[i][0] * d[0] + P[i][1] * d[1]); prof.push(m * 1.02 + 0.012); }
  for (let r = 0; r < R; r++) { const f = r / (R - 1), z = lerp(z0, z1, f); for (let a = 0; a < M; a++) { const th = a / M * 2 * Math.PI, s = Math.sin(th), c = -Math.cos(th), rad = (prof[a] + 0.13 * Math.pow(f, 0.85)) * (1 + 0.05 * f * Math.sin(th * 9)), x = s * rad; pos.push(x, c * rad, z); rob.push(c < -0.2 ? Math.abs(x) / TRIM : 3, 1); const L = clamp(0.5 + x / 0.16), w = (c < 0 ? 0.85 : 0.35) * Math.pow(f, 0.8); jnt.push(ji('Bip01 Pelvis'), ji('Bip01 L Thigh'), ji('Bip01 R Thigh'), 0); wgt.push(1 - w, w * L, w * (1 - L), 0); } }
  for (let r = 0; r < R - 1; r++) for (let a = 0; a < M; a++) { const b = (a + 1) % M, i = base + r * M + a, j = base + r * M + b; out.push(i, i + M, j, j, i + M, j + M); }
  const nor = new Float32Array(pos.length); for (let k = 0; k < out.length; k += 3) { const [a, b, c] = [0, 1, 2].map(q => pos.slice(out[k + q] * 3, out[k + q] * 3 + 3)), f = cross(sub(b, a), sub(c, a)); for (let q = 0; q < 3; q++) for (let h = 0; h < 3; h++) nor[out[k + q] * 3 + h] += f[h]; }
  for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  const buf = root.listBuffers()[0], acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf), mat = doc.createMaterial('robe').setBaseColorFactor([0.012, 0.012, 0.014, 1]).setRoughnessFactor(0.85).setMetallicFactor(0).setDoubleSided(true);
  mesh.addPrimitive(doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(out))).setAttribute('POSITION', acc('VEC3', new Float32Array(pos))).setAttribute('NORMAL', acc('VEC3', nor)).setAttribute('_ROBE', acc('VEC2', new Float32Array(rob))).setAttribute('JOINTS_0', acc('VEC4', new Uint16Array(jnt))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(wgt))));
}

async function avatar(id, { src, robe }) {
  if (['hi', 'lo'].every(q => fs.existsSync(path.join(OUT, q, id + '.glb')))) return console.log(`略過 ${id}（已存在）`);
  const name = src.split('/')[1], dir = `Assets/Avatars/${src}/`, fbx = await get(`${dir}Export/${name}.fbx`); if (!fbx) throw new Error('找不到模型 ' + src);
  const glb = toGlb(fbx), probe = await io.read(glb), prefix = probe.getRoot().listMaterials().map(m => m.getName().match(/^([a-z]+\d+)_/i)?.[1]).find(Boolean), T = {};
  for (const part of ['body', 'head', 'opacity']) for (const k of ['color', 'normal']) T[part + k] = await get(`${dir}Textures/${prefix}_${part}_${k}.tga`);
  for (const [q, S] of [['hi', 1024], ['lo', 512]]) {
    const doc = await io.read(glb), root = doc.getRoot(); doc.createExtension(EXTTextureWebP).setRequired(true);
    const tex = async (part, k, s, alpha) => { const f = T[part + k]; if (!f) return null; let im = tga(f).resize(s, s); if (!alpha) im = im.removeAlpha(); return doc.createTexture(`${part}_${k}`).setMimeType('image/webp').setImage(await im.webp({ quality: k === 'normal' ? 90 : 82 }).toBuffer()); };
    for (const m of root.listMaterials()) {
      const part = ['body', 'head', 'opacity'].find(k => m.getName().includes(k)); if (!part) continue; m.setName(part);
      m.setBaseColorTexture(await tex(part, 'color', S, part === 'opacity')).setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(part === 'head' ? 0.6 : 0.8).setEmissiveFactor([0, 0, 0]).setEmissiveTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null);
      if (part === 'opacity') m.setAlphaMode('MASK').setAlphaCutoff(0.4).setDoubleSided(true).setNormalTexture(null); else m.setAlphaMode('OPAQUE').setNormalTexture(await tex(part, 'normal', S / 2, false));
    }
    if (robe) addRobe(doc); root.listAnimations().forEach(a => a.dispose());
    await doc.transform(prune(), dedup(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(path.join(OUT, q, id + '.glb'), doc);
  }
  console.log(`完成 ${id}：電腦版 ${fs.statSync(path.join(OUT, 'hi', id + '.glb')).size >> 10} KB，手機版 ${fs.statSync(path.join(OUT, 'lo', id + '.glb')).size >> 10} KB`);
}

const MAXT = 12;                                            // 每段動作最多留 12 秒；待機類用 LoopPingPong 循環就不會跳格
async function anim(name) {
  const o = path.join(OUT, 'anim', name + '.glb'); if (fs.existsSync(o)) return; let fbx = null; for (const d of ANIM) if ((fbx = await get(`${d}${name}.max.fbx`))) break; if (!fbx) return console.log(`（沒有 ${name}，略過）`);
  const doc = await io.read(toGlb(fbx)), root = doc.getRoot();
  for (const a of root.listAnimations()) { a.setName(name); for (const c of a.listChannels()) if (/Nub|Footsteps/.test(c.getTargetNode()?.getName() || '') || c.getTargetPath() === 'scale') c.dispose();
    for (const s of a.listSamplers()) { const t = s.getInput().getArray(), v = s.getOutput(), e = v.getElementSize(); let n = t.findIndex(x => x > MAXT); if (n < 0) n = t.length; s.setInput(doc.createAccessor().setType('SCALAR').setArray(t.slice(0, n)).setBuffer(root.listBuffers()[0])); s.setOutput(doc.createAccessor().setType(v.getType()).setArray(v.getArray().slice(0, n * e)).setBuffer(root.listBuffers()[0])); } }
  await doc.transform(resample({ tolerance: 0.0005 }), prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(o, doc); console.log(`動作 ${name}：${fs.statSync(o).size >> 10} KB`);
}

if (!animsOnly) for (const [id, c] of Object.entries(cast.avatars)) if (!only || only === id) await avatar(id, c);
if (!only) { const [both, male] = Object.values(cast.animations); for (const a of both) for (const s of ['m_', 'f_']) await anim(s + a); for (const a of male) await anim('m_' + a); }
const lic = await get('LICENSE.md'); if (lic) fs.copyFileSync(lic, path.join(OUT, 'LICENSE-Rocketbox.md')); console.log('全部完成。授權聲明：public/models/LICENSE-Rocketbox.md');
