// 外觀調整：把素材庫角色改成適合台灣法庭的樣子（深色頭髮、深棕瞳色、制服改色、遮蓋圖案與英文字）。
// 設定寫在 cast.json 每個角色的 look：
//   hair: "keep"            不改髮色（灰白髮、禿頭）；沒寫就改成深色
//   neckEnd: 0.70           頭部貼圖中，脖子到這個高度為止，以下都是頭髮（金髮角色用）
//   hairLow: true           脖子旁邊也有頭髮貼圖（長髮角色用）
//   tint: [r, g, b]         低彩度的布料乘上這個比例（灰制服改深藍）
//   recolor: {hue:[a,b], sat, to, gain}   指定色相範圍的布料改色
//   knit: {box, to, gain}  把一塊皮膚畫成布料（無袖上衣變成長袖毛衣，P13c）。box 是貼圖座標 0～1
//   patch: [[x, y, w, h, dx, dy], ...]    用旁邊的布料蓋掉一塊區域（0～1 座標）
//   drop: ["equipment"]     整個部件不要
//   skin: [[x, y], ...]     淺色頭髮和膚色分不開時，描出臉、耳朵、脖子的範圍（貼圖座標 0～100），範圍外都當頭髮（P6）
import sharp from 'sharp';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lum = (r, g, b) => (0.3 * r + 0.59 * g + 0.11 * b) / 255;
const dark = l => { const v = Math.pow(l, 1.25) * 0.40 * 255; return [v * 1.05, v * 0.96, v * 0.92]; };        // 深棕黑髮，保留髮絲明暗

export async function restyle(im, part, look = {}) {
  const { data: d, info } = await im.ensureAlpha().raw().toBuffer({ resolveWithObject: true }), w = info.width, h = info.height, at = (x, y) => (clamp(Math.round(y), 0, h - 1) * w + clamp(Math.round(x), 0, w - 1)) * 4;
  const put = (i, c, k) => { for (let q = 0; q < 3; q++) d[i + q] = clamp(Math.round(d[i + q] * (1 - k) + c[q] * k), 0, 255); };
  if (part === 'opacity' && look.hair !== 'keep') for (let i = 0; i < d.length; i += 4) put(i, dark(lum(d[i], d[i + 1], d[i + 2])), 1);
  if (part === 'head' && look.skin) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#000"/><polygon fill="#fff" points="${look.skin.map(([x, y]) => `${x * w / 100},${y * h / 100}`).join(' ')}"/></svg>`;
    const mask = await sharp(Buffer.from(svg)).blur(w * 0.003).extractChannel(0).raw().toBuffer(), neckEnd = look.neckEnd ?? 0.88;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, i = (y * w + x) * 4, e = Math.hypot(u - 0.263, v - 0.932), l = lum(d[i], d[i + 1], d[i + 2]);
      if (e < 0.021) { put(i, [l * 105 + 6, l * 66 + 3, l * 42 + 2], (1 - smooth(0.0165, 0.0205, e)) * (1 - smooth(0.80, 0.95, l))); continue; }
      if ((v > 0.60 && u < 0.13) || (v > 0.84 && u < 0.20) || e < 0.069) continue;
      put(i, dark(l), v < 0.56 ? 1 - mask[y * w + x] / 255 : v < neckEnd && v < 0.57 + 0.60 * (0.5 - Math.abs(u - 0.5)) ? 0 : 1);
    }
  } else if (part === 'head') {
    let s = 0, n = 0; for (let y = 0.19; y < 0.24; y += 0.004) for (let x = 0.43; x < 0.57; x += 0.004) { const i = at(x * w, y * h); s += lum(d[i], d[i + 1], d[i + 2]); n++; } const skin = s / n, neckEnd = look.neckEnd ?? 0.88, neck = (u, v) => v < neckEnd && v < 0.57 + 0.60 * (0.5 - Math.abs(u - 0.5));
    const ell = (u, v, cx, cy, rx, ry) => Math.hypot((u - cx) / rx, (v - cy) / ry);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, i = (y * w + x) * 4;
      const e = Math.hypot(u - 0.263, v - 0.932); if (e < 0.021) { const l = lum(d[i], d[i + 1], d[i + 2]); put(i, [l * 105 + 6, l * 66 + 3, l * 42 + 2], (1 - smooth(0.0165, 0.0205, e)) * (1 - smooth(0.80, 0.95, l))); continue; }     // 虹膜改深棕
      if (look.hair === 'keep' || (v > 0.60 && (u < 0.13 || (u < 0.34 && v > 0.84)))) continue;                                                      // 左下角是口腔與眼睛
      const l = lum(d[i], d[i + 1], d[i + 2]), byLum = smooth(0.12, 0.38, (skin - l) / skin); let zone;
      if (v < 0.56) zone = Math.min(smooth(1.0, 1.35, ell(u, v, 0.5, 0.31, 0.205, 0.20)), smooth(1.0, 1.5, ell(u, v, 0.24, 0.355, 0.045, 0.065)), smooth(1.0, 1.5, ell(u, v, 0.76, 0.355, 0.045, 0.065)), 1 - smooth(0.44, 0.52, v));   // 臉、耳朵、脖子以外
      else zone = neck(u, v) ? 0 : 1;
      const inFace = v < 0.56 && ell(u, v, 0.5, 0.31, 0.205, 0.20) < 1, low = v >= 0.56, k = inFace ? 0 : low ? (zone ? 1 : look.hairLow && v > 0.60 ? smooth(0.16, 0.34, (skin - l) / skin) : 0) : Math.max(zone * (zone > 0.95 ? 1 : byLum), byLum * smooth(0.0, 0.25, zone));
      if (k > 0) put(i, dark(l), k);
    }
  }
  if (part === 'body') {
    for (const [px, py, pw, ph, dx, dy] of look.patch || []) { const src = Buffer.from(d); for (let y = Math.floor(py * h); y < (py + ph) * h; y++) for (let x = Math.floor(px * w); x < (px + pw) * w; x++) { const u = (x / w - px) / pw, v = (y / h - py) / ph, k = smooth(0, 0.14, Math.min(u, 1 - u, v, 1 - v)), i = (y * w + x) * 4, j = at(x + dx * w, y + dy * h); put(i, [src[j], src[j + 1], src[j + 2]], k); } }
    if (look.knit) { const { box: [bx, by, bw, bh], to, gain = 1 } = look.knit, t = [1, 3, 5].map(q => parseInt(to.slice(q, q + 2), 16)); for (let y = Math.floor(by * h); y < (by + bh) * h; y++) for (let x = Math.floor(bx * w); x < Math.min(w, (bx + bw) * w); x++) { const i = (y * w + x) * 4, l = 0.78 * gain + ((x + y) % 4 < 2 ? 0.02 : -0.02) + (lum(d[i], d[i + 1], d[i + 2]) - 0.6) * 0.55; put(i, t.map(q => q * Math.max(0.35, l)), 1); } }
    if (look.tint || look.recolor) for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
      if (look.tint) put(i, [r * look.tint[0], g * look.tint[1], b * look.tint[2]], 1 - smooth(0.16, 0.26, sat));
      if (look.recolor) { const { hue, sat: s0, to, gain = 1 } = look.recolor, c = mx - mn; if (!c) continue; const hh = 60 * (mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4), k = smooth(hue[0] - 12, hue[0], hh) * (1 - smooth(hue[1], hue[1] + 12, hh)) * smooth(s0 - 0.06, s0 + 0.04, sat), t = [1, 3, 5].map(q => parseInt(to.slice(q, q + 2), 16)), l = lum(r, g, b) * gain; put(i, t.map(q => q * l), k); }
    }
  }
  return sharp(d, { raw: { width: w, height: h, channels: 4 } });
}
