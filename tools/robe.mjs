// 法袍產生器：量出身體外圍輪廓、抹平後重新長出一件寬鬆法袍，並刪掉被法袍蓋住的衣服（避免穿模）。
// 產出兩個材質：robe（上身與袖子）、robe_skirt（下襬，坐著時可隱藏）。
// 頂點屬性 _ROBE = (到鑲邊起點的距離 ÷ 鑲邊寬, 1)；x < 1 的地方是鑲邊，顏色在遊戲執行時設定。
// 綁定姿勢：Z 向上、-Y 為正面、單位公尺。
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, t) => a + (b - a) * t, mixV = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function bindPos(m) { // 由反綁定矩陣求骨頭位置
  const [a, b, c, , e, f, g, , i, j, k, , x, y, z] = m, d = a * (f * k - g * j) - b * (e * k - g * i) + c * (e * j - f * i);
  const R = [(f * k - g * j) / d, (c * j - b * k) / d, (b * g - c * f) / d, (g * i - e * k) / d, (a * k - c * i) / d, (c * e - a * g) / d, (e * j - f * i) / d, (b * i - a * j) / d, (a * f - b * e) / d];
  return [-(x * R[0] + y * R[3] + z * R[6]), -(x * R[1] + y * R[4] + z * R[7]), -(x * R[2] + y * R[5] + z * R[8])];
}

export function addRobe(doc, { collar = false } = {}) {
  const root = doc.getRoot(), mesh = root.listMeshes()[0], skin = root.listSkins()[0], names = skin.listJoints().map(j => j.getName()), ibm = skin.getInverseBindMatrices(), B = {};
  names.forEach((n, i) => B[n] = bindPos(ibm.getElement(i, []))); const J = s => names.indexOf('Bip01 ' + s);
  const body = mesh.listPrimitives().find(p => p.getMaterial().getName().includes('body')), at = k => body.getAttribute(k), n = at('POSITION').getCount(), idx = [...body.getIndices().getArray()], P = [], JN = [], W = [], kind = [];
  for (let i = 0; i < n; i++) {
    P.push(at('POSITION').getElement(i, [])); const j = at('JOINTS_0').getElement(i, []), w = at('WEIGHTS_0').getElement(i, []); JN.push(j); W.push(w);
    const top = names[j[w.indexOf(Math.max(...w))]]; kind.push(/UpperArm|Forearm|ForeTwist/.test(top) ? 'arm' : /Clavicle|Spine|Pelvis|Neck$/.test(top) ? 'torso' : 'x');
  }
  const S = B['Bip01 L UpperArm'], nk = B['Bip01 Neck'], hip = B['Bip01 Pelvis'][2], TRIM = S[0] < 0.19 ? 0.10 : 0.115;   // 鑲邊寬：男 11.5、女 10 公分（體型較小，照比例縮）
  const zV = nk[2] - 0.27, zTop = nk[2] - 0.035, rN = 0.088, K = rN / (zTop - zV), yN = nk[1] - 0.012;      // V 領底、肩頂、頸圈
  const yC = B['Bip01 Spine2'][1], zA = S[2] - 0.15, zB = hip + 0.02;                                         // 上半球面中心、上身下緣

  // 1. 欄：正面密、背面疏；頭尾在正中央重疊，做出對襟
  const half = []; for (let a = 0; a < 60; a += 5) half.push(a); for (let a = 60; a <= 180; a += 10) half.push(a);
  const TH = [-2, ...half.slice(1), ...half.slice(1, -1).reverse().map(a => 360 - a), 359.2, 361.6, 362].map(a => a * Math.PI / 180), nT = TH.length;

  // 2. 量輪廓：從身體中軸往外打射線，取最外側的交點
  const tri = []; for (let k = 0; k < idx.length; k += 3) { const T = [idx[k], idx[k + 1], idx[k + 2]]; if (T.every(i => kind[i] === 'torso' || (kind[i] === 'arm' && Math.abs(P[i][0]) < S[0] + 0.03))) tri.push([P[T[0]], sub(P[T[1]], P[T[0]]), sub(P[T[2]], P[T[0]])]); }
  const ray = (o, d) => { let best = 0; for (const [a, e1, e2] of tri) { const p = cross(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-9) continue; const s = sub(o, a), u = dot(s, p) / det; if (u < 0 || u > 1) continue; const q = cross(s, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) continue; const t = dot(e2, q) / det; if (t > best) best = t; } return best; };
  const zs = []; for (let z = zB; z < zA - 0.01; z += 0.03) zs.push(z); const phis = []; for (let f = 0; f <= 84; f += 4) phis.push(f * Math.PI / 180);
  const nc = zs.length, nr = nc + phis.length, dir = (th, r) => r < nc ? [Math.sin(th), -Math.cos(th), 0] : [Math.cos(phis[r - nc]) * Math.sin(th), -Math.cos(phis[r - nc]) * Math.cos(th), Math.sin(phis[r - nc])], org = r => r < nc ? [0, yC, zs[r]] : [0, yC, zA];
  const maxX = S[0] + 0.035; let R = TH.map(th => Array.from({ length: nr }, (_, r) => { const d = dir(th, r); let v = ray(org(r), d); if (Math.abs(d[0]) > 1e-3) v = Math.min(v, maxX / Math.abs(d[0])); return v; }));
  for (let pass = 0; pass < 40; pass++) R = R.map((c, t) => c.map((v, r) => v > 0.06 ? v : Math.max(v, 0.98 * ((R[(t + 1) % nT][r] + R[(t + nT - 1) % nT][r]) / 2))));      // 袖孔補洞
  for (let pass = 0; pass < 9; pass++) R = R.map((c, t) => c.map((v, r) => { let s = v * 2, w = 2; for (const [dt, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r2 = r + dr; if (r2 < 0 || r2 >= nr) continue; s += R[(t + dt + nT) % nT][r2]; w++; } return s / w; }));   // 抹平西裝領
  for (const c of R) for (let r = nc - 1; r >= 0; r--) c[r] = Math.max(c[r], c[r + 1] * 0.997);                 // 胸部以下直接垂下，不收腰
  const topAt = x => { for (let e = 0.012; ; e += 0.008) { let m = 0; for (let i = 0; i < n; i++) if (kind[i] !== 'x' && Math.abs(Math.abs(P[i][0]) - x) < e && Math.abs(P[i][1] - yN) < 0.06 + e) m = Math.max(m, P[i][2]); if (m > S[2] - 0.05 || e > 0.08) return Math.max(m, S[2]); } };   // 附近沒有頂點就放寬範圍
  const x1 = 0.125, x2 = S[0] - 0.015, h1 = topAt(x1), h2 = Math.min(topAt(x2), h1 - 0.008), slope = Math.min(0, (h2 - h1) / (x2 - x1)), cap = x => h1 + slope * (Math.abs(x) - x1) + 0.014;   // 肩線：不讓頸側隆起
  const flat = p => p[2] > zA + 0.05 ? [p[0], p[1], Math.min(p[2], cap(p[0]) - 1.1 * Math.max(0, Math.abs(p[1] - yN) - 0.03) ** 1.5 * 2)] : p;
  const pt0 = (t, r) => { const f = r < nc ? 0 : phis[r - nc] * 180 / Math.PI, off = (r < nc ? mix(0.045, 0.03, r / nc) : mix(0.03, 0.011, (r - nc) / (nr - nc))) + 0.02 * Math.sin(TH[t]) ** 2 * smooth(12, 34, f) * (1 - smooth(58, 76, f));   // 肩頭多留一點，蓋住墊肩
    return add(org(r), mul(dir(TH[t], r), R[t][r] + off)); }, pt = (t, r) => flat(pt0(t, r));

  // 3. 領口：正面 V 形，兩側與後面沿頸圈；每一欄切在領口上
  const open = p => p[2] > zV && ((p[1] < yN && Math.abs(p[0]) < K * (p[2] - zV)) || Math.hypot(p[0], p[1] - yN) < rN);
  const zW = zV - 0.09, LOW = 5, UP = 13, grid = [];
  for (let t = 0; t < nT; t++) {
    const line = Array.from({ length: nr }, (_, r) => pt(t, r)); let end = line.length - 1, stop = line[end];
    for (let r = 1; r < line.length; r++) if (open(line[r])) { let a = line[r - 1], b = line[r]; for (let i = 0; i < 24; i++) { const m = mixV(a, b, 0.5); if (open(m)) b = m; else a = m; } end = r; stop = a; break; }
    const poly = [...line.slice(0, end), stop], atZ = z => { for (let i = 1; i < poly.length; i++) if (poly[i][2] >= z) return mixV(poly[i - 1], poly[i], clamp((z - poly[i - 1][2]) / (poly[i][2] - poly[i - 1][2] || 1))); return poly.at(-1); };
    const col = []; for (let i = 0; i < LOW; i++) col.push(atZ(mix(zB, zW, i / LOW)));
    const start = atZ(zW), k0 = poly.findIndex(p => p[2] >= zW), rest = [start, ...poly.slice(k0)], L = [0]; for (let i = 1; i < rest.length; i++) L.push(L[i - 1] + len(sub(rest[i], rest[i - 1])));
    for (let i = 0; i <= UP; i++) { const s = L.at(-1) * i / UP; let k = 1; while (k < L.length - 1 && L[k] < s) k++; col.push(mixV(rest[k - 1], rest[k], clamp((s - L[k - 1]) / (L[k] - L[k - 1] || 1)))); }
    const lift = t >= nT - 3 ? 0.006 : 0; grid.push(col.map(p => add(p, mul([Math.sin(TH[t]), -Math.cos(TH[t]), 0], lift))));   // 對襟上層略高
  }
  const nR = LOW + UP + 1, zHem = 0.30, SK = 9;

  // 4. 鑲邊：到「領口＋對襟」這條線的距離
  const edge = [...grid.map(c => c.at(-1)), grid[nT - 1].at(-1)], front = [grid[0].at(-1), [0, grid[0][0][1], zHem]];
  const segD = (p, a, b) => { const d = sub(b, a), k = clamp(dot(sub(p, a), d) / (dot(d, d) || 1)); return len(sub(p, add(a, mul(d, k)))); };
  const neckD = p => { let m = 9; for (let i = 1; i < edge.length; i++) m = Math.min(m, segD(p, edge[i - 1], edge[i])); return m; };
  const trimT = p => { const w = mix(TRIM, TRIM * 0.78, smooth(zV + 0.10, zTop, p[2])), f = p[1] < yN ? Math.abs(p[0]) - Math.max(0, K * (p[2] - zV)) * 0 : 9, down = p[2] <= zV ? (p[1] < yN ? Math.abs(p[0]) : 9) : 9; return Math.min(neckD(p), down, f > 8 ? 9 : segD(p, front[0], front[1])) / w; };

  // 5. 骨架權重：取最近的身體頂點，再在網格上抹平
  const src = []; for (let i = 0; i < n; i++) if (kind[i] === 'torso' || (kind[i] === 'arm' && Math.abs(P[i][0]) < S[0] + 0.05)) src.push(i);
  const near = p => { const b = []; for (const i of src) { const d = (P[i][0] - p[0]) ** 2 + (P[i][1] - p[1]) ** 2 + (P[i][2] - p[2]) ** 2; if (b.length < 5 || d < b.at(-1)[0]) { b.push([d, i]); b.sort((x, y) => x[0] - y[0]); if (b.length > 5) b.pop(); } } const m = {}; for (const [d, i] of b) { const w = 1 / (d + 1e-4); JN[i].forEach((j, q) => { if (W[i][q] > 0) m[j] = (m[j] || 0) + W[i][q] * w; }); } return norm(m); };
  const norm = m => { const e = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((a, x) => a + x[1], 0) || 1; return Object.fromEntries(e.map(([k, v]) => [k, v / s])); };
  let WG = grid.map(c => c.map(near)); for (let pass = 0; pass < 4; pass++) WG = WG.map((c, t) => c.map((m, r) => { const s = {}; for (const [dt, dr, w] of [[0, 0, 2], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) { const r2 = r + dr; if (r2 < 0 || r2 >= nR) continue; for (const [k, v] of Object.entries(WG[(t + dt + nT) % nT][r2])) s[k] = (s[k] || 0) + v * w; } return norm(s); }));
  for (const c of WG) for (let r = 0; r < 3; r++) { const q = [1, 1, 0.5][r], m = {}; for (const [k, v] of Object.entries(c[r])) m[k] = v * (1 - q); const pv = J('Pelvis'); m[pv] = (m[pv] || 0) + q; c[r] = norm(m); }   // 腰線跟下襬一起動
  const M = { robe: { pos: [], rob: [], jnt: [], wgt: [], ix: [] }, robe_skirt: { pos: [], rob: [], jnt: [], wgt: [], ix: [] } };
  const put = (g, p, t, m) => { const e = Object.entries(m); g.pos.push(...p); g.rob.push(t, 1); for (let q = 0; q < 4; q++) { g.jnt.push(e[q] ? +e[q][0] : 0); g.wgt.push(e[q] ? e[q][1] : 0); } return g.pos.length / 3 - 1; };
  const quad = (g, a, b, c, d) => g.ix.push(a, b, c, c, b, d);

  // 6. 上身
  const g = M.robe, id = grid.map((c, t) => c.map((p, r) => put(g, p, t === nT - 1 ? 1.6 : trimT(p), WG[t][r])));
  const lip = grid.map((c, t) => { const p = c.at(-1), q = add(p, [-p[0] * 0.10, (yN - p[1]) * 0.12, -0.012]); return put(g, q, 0, WG[t].at(-1)); });                 // 領口往內翻一圈，做出厚度
  for (let t = 0; t < nT - 1; t++) { for (let r = 0; r < nR - 1; r++) quad(g, id[t][r], id[t + 1][r], id[t][r + 1], id[t + 1][r + 1]); quad(g, id[t].at(-1), id[t + 1].at(-1), lip[t], lip[t + 1]); }

  // 6-2. 白色領套（cast.json 寫 collar: true 才有）：填在 V 領口內，給內搭領口太低的角色用
  const lady = collar, topZ = x => nk[2] - 0.062 + 6.5 * x * x;                     // 圓領，中央低、兩側高
  if (lady) {
    const pts = []; for (let t = 0; t < nT; t++) if (Math.cos(TH[t]) > 0.25) for (let r = 0; r < nr; r++) { const q = pt0(t, r); if (q[2] > zV - 0.12) pts.push(q); }
    const yAt = (x, z) => { let a = 0, b = 0; for (const q of pts) { const w = 1 / (((q[0] - x) ** 2 + (q[2] - z) ** 2) ** 1.5 + 2e-6); a += q[1] * w; b += w; } return a / b; };
    const c = M.robe_collar = { pos: [], rob: [], jnt: [], wgt: [], ix: [] }, NX = 14, NZ = 12; let prev = null;
    for (let i = 0; i <= NZ; i++) { const ring = []; for (let j = 0; j <= NX; j++) { const s = j / NX * 2 - 1, zMid = mix(zV - 0.03, nk[2] - 0.03, i / NZ), half2 = Math.min(0.085, Math.max(0, K * (zMid - zV)) + 0.03), x = s * half2, z = Math.min(zMid, topZ(x)), y = yAt(x, z) + 0.016 + 0.9 * Math.max(0, z - (nk[2] - 0.09)) * 0.25; ring.push(put(c, [x, y, z], 0, near([x, y, z]))); } if (prev) for (let j = 0; j < NX; j++) quad(c, prev[j], prev[j + 1], ring[j], ring[j + 1]); prev = ring; }
  }

  // 7. 袖子：寬袖，袖口鑲邊
  for (const s of ['L', 'R']) {
    const A = B[`Bip01 ${s} UpperArm`], E = B[`Bip01 ${s} Forearm`], H = B[`Bip01 ${s} Hand`], l1 = len(sub(E, A)), l2 = len(sub(H, E)), T = l1 + l2 + 0.015, d1 = unit(sub(E, A)), d2 = unit(sub(H, E)), SEG = 18;
    const rows = [-0.062, -0.055, -0.035, -0.01, 0.02, 0.06, 0.11, 0.17, l1 - 0.05, l1, l1 + 0.05, T - TRIM - 0.03, T - TRIM, T - TRIM * 0.5, T]; let prev = null;
    for (const a of rows) {
      const k = smooth(l1 - 0.06, l1 + 0.06, a), c = a < l1 ? add(A, mul(d1, a)) : add(E, mul(d2, a - l1)), d = unit(mixV(d1, d2, k)), u = unit(cross(d, [0, 1, 0])), v = cross(d, u), f = clamp(a / T), rad = 0.08 * Math.sqrt(Math.max(0.0004, 1 - (clamp((0.06 - a) / 0.123)) ** 2)) + 0.022 * f * f;
      const sh = smooth(-0.06, 0.06, a), m = norm({ [J(s + ' Clavicle')]: (1 - sh) * 0.6 + 1e-6, [J(s + ' UpperArm')]: Math.max(1e-6, (0.4 + 0.6 * sh) * (1 - k)), [J(s + ' Forearm')]: k + 1e-6 }), ring = [];
      for (let q = 0; q <= SEG; q++) { const th = q / SEG * 2 * Math.PI, w = add(mul(u, Math.cos(th)), mul(v, Math.sin(th))), low = clamp(-w[2]); ring.push(put(g, add(c, mul(w, rad * (1 + 0.34 * low * f * f))), (T - a) / TRIM, m)); }
      if (prev) for (let q = 0; q < SEG; q++) quad(g, prev[q], prev[q + 1], ring[q], ring[q + 1]); prev = ring;
    }
  }

  // 8. 下襬
  const k = M.robe_skirt; let prev = null;
  for (let r = 0; r < SK; r++) {
    const f = r / (SK - 1), z = mix(zB + 0.05, zHem, f), ring = [];
    for (let t = 0; t < nT; t++) { const th = TH[t], q = grid[t][0], base = Math.hypot(q[0], q[1] - yC) - 0.004, rad = (base + 0.10 * Math.pow(f, 0.9)) * (1 + 0.035 * f * Math.sin(th * 9)), p = [Math.sin(th) * rad, yC - Math.cos(th) * rad, z], c = Math.cos(th), L = clamp(0.5 + p[0] / 0.16), w = (c > 0 ? 0.85 : 0.35) * Math.pow(f, 0.8);
      ring.push(put(k, p, t === nT - 1 ? 1.6 : (c > 0.2 ? Math.abs(p[0]) / TRIM : 3), norm({ [J('Pelvis')]: 1 - w + 1e-6, [J('L Thigh')]: w * L + 1e-6, [J('R Thigh')]: w * (1 - L) + 1e-6 }))); }
    if (prev) for (let t = 0; t < nT - 1; t++) quad(k, ring[t], ring[t + 1], prev[t], prev[t + 1]); prev = ring;
  }

  // 9. 刪掉被蓋住的衣服：保留領口內、袖口內 10 公分、腰以下
  const hid = P.map((p, i) => {
    if (lady && kind[i] !== 'arm' && p[1] < yN + 0.01 && p[2] > zV - 0.06 && p[2] < topZ(p[0]) - 0.004 && Math.abs(p[0]) < 0.12) return true;
    if (kind[i] === 'torso') return p[2] > hip + 0.10 && !(p[2] > zV - 0.05 && p[1] < yN + 0.02 && Math.abs(p[0]) < Math.max(0, K * (Math.min(p[2], zTop) - zV)) + mix(0.03, 0.006, smooth(zV + 0.08, zTop, p[2]))) && !(p[2] > nk[2] - 0.13 && Math.hypot(p[0], p[1] - yN) < rN + 0.008);
    if (kind[i] === 'arm') { const s = p[0] > 0 ? 'L' : 'R', H = B[`Bip01 ${s} Hand`], E = B[`Bip01 ${s} Forearm`], d = unit(sub(H, E)); return dot(sub(H, p), d) > 0.10; } return false;
  });
  const keep = []; for (let q = 0; q < idx.length; q += 3) if (!(hid[idx[q]] && hid[idx[q + 1]] && hid[idx[q + 2]])) keep.push(idx[q], idx[q + 1], idx[q + 2]);
  const pos = at('POSITION').getArray().slice(), used = new Set(keep); for (const i of used) if (hid[i]) { const p = P[i]; if (kind[i] === 'torso') { const c = [0, p[2] > zA ? yN : yC, p[2] > zA ? Math.min(p[2], zA + 0.1) : p[2]], q = add(p, mul(unit(sub(c, p)), 0.028)); pos.set(q, i * 3); } else { const c = [Math.sign(p[0]) * S[0] * 0.8, S[1], S[2] - 0.07], near = len(sub(p, [Math.sign(p[0]) * S[0], S[1], S[2]])) < 0.11; if (near) pos.set(add(p, mul(unit(sub(c, p)), 0.035)), i * 3); } }
  at('POSITION').setArray(pos);
  const buf = root.listBuffers()[0], acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf); body.setIndices(acc('SCALAR', new Uint16Array(keep)));

  // 10. 寫入
  for (const [name, m] of Object.entries(M)) {
    const nor = new Float32Array(m.pos.length), V = i => m.pos.slice(i * 3, i * 3 + 3); for (let q = 0; q < m.ix.length; q += 3) { const [a, b, c] = [V(m.ix[q]), V(m.ix[q + 1]), V(m.ix[q + 2])], f = cross(sub(b, a), sub(c, a)); for (let h = 0; h < 3; h++) for (let x = 0; x < 3; x++) nor[m.ix[q + h] * 3 + x] += f[x]; }
    for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
    const mat = doc.createMaterial(name)/* 粗糙度刻意不同，避免 dedup 把材質合併 */.setBaseColorFactor(name === 'robe_collar' ? [0.86, 0.85, 0.82, 1] : [0.012, 0.012, 0.014, 1]).setRoughnessFactor({ robe: 0.85, robe_skirt: 0.86, robe_collar: 0.87 }[name]).setMetallicFactor(0).setDoubleSided(true);
    mesh.addPrimitive(doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(m.ix))).setAttribute('POSITION', acc('VEC3', new Float32Array(m.pos))).setAttribute('NORMAL', acc('VEC3', nor)).setAttribute('_ROBE', acc('VEC2', new Float32Array(m.rob))).setAttribute('JOINTS_0', acc('VEC4', new Uint16Array(m.jnt))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(m.wgt))));
  }
  return { triangles: { robe: g.ix.length / 3, skirt: k.ix.length / 3, bodyBefore: idx.length / 3, bodyAfter: keep.length / 3 } };
}
