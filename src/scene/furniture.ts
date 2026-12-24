// 家具元件，其他場景（辦公室、羈押庭）也會用。區域座標：使用者在 −Z 側、面向 +Z，y 從地面算。
import * as THREE from 'three';
import type { Builder } from './builder.ts';
import { DESK_TOP, SEAT_TOP } from './layout.ts';
import { transcript } from './labels.ts';

/** 地面上的柔和暗影，讓家具看起來是放在地上，手機版也有 */
export function contact(b: Builder, w: number, d: number, x = 0, z = 0) {
  b.add('contact', new THREE.PlaneGeometry(w + 0.36, d + 0.36), x, 0.004, z, { x: -Math.PI / 2 });
}

/** 正面的飾板：深色底，凸出一排淺色板 */
export function panelled(b: Builder, length: number, height: number, bottom: number, z: number, count: number) {
  b.box('walnut', length, height, 0.03, 0, bottom + height / 2, z);
  const w = length / count;
  for (let i = 0; i < count; i++) {
    b.box('oak', w - 0.12, height - 0.14, 0.02, (i + 0.5) * w - length / 2, bottom + height / 2, z + 0.02);
  }
}

export function desk(b: Builder, length: number, depth: number) {
  b.box('oak', length, 0.04, depth, 0, DESK_TOP - 0.02, 0);
  for (const s of [-1, 1]) b.box('walnut', 0.04, DESK_TOP - 0.04, depth - 0.08, s * (length / 2 - 0.05), (DESK_TOP - 0.04) / 2, 0);
  panelled(b, length - 0.14, 0.62, 0.08, depth / 2 - 0.07, Math.max(2, Math.round(length / 0.7)));
  contact(b, length, depth);
}

/** 法檯：飾板從平台下的地面一路到桌面，遮住平台前緣。y 0 是平台面 */
export function judgesBench(b: Builder, length: number, depth: number, platform: number) {
  b.box('oak', length, 0.05, depth, 0, DESK_TOP - 0.025, 0);
  for (const s of [-1, 1]) b.box('walnut', 0.05, DESK_TOP - 0.05, depth - 0.06, s * (length / 2 - 0.04), (DESK_TOP - 0.05) / 2, 0);
  panelled(b, length - 0.04, DESK_TOP + platform - 0.09, 0.04 - platform, depth / 2 - 0.04, 9);
  b.box('walnut', length + 0.02, 0.1, 0.05, 0, 0.05 - platform, depth / 2 - 0.02);
}

export function podium(b: Builder, width: number, depth: number, height: number) {
  b.box('oak', width, 0.035, depth, 0, height - 0.0175, 0);
  for (const s of [-1, 1]) b.box('walnut', 0.035, height - 0.035, depth - 0.05, s * (width / 2 - 0.04), (height - 0.035) / 2, 0);
  panelled(b, width - 0.1, height - 0.1, 0.05, depth / 2 - 0.05, 2);
  b.box('walnut', width - 0.1, 0.025, depth - 0.1, 0, height - 0.24, 0);
  contact(b, width, depth);
}

/** 放在桌面側邊的筆錄螢幕，(x, z) 是底座，top 是桌面高度 */
export function monitor(b: Builder, x: number, z: number, top = DESK_TOP, turn = 0) {
  b.at(x, top, z, turn, () => {
    b.box('black', 0.2, 0.012, 0.15, 0, 0.006, 0);
    b.box('black', 0.04, 0.12, 0.02, 0, 0.06, 0.03);
    b.box('black', 0.46, 0.28, 0.022, 0, 0.23, 0.01, { x: 0.12 });
    transcript(b, 0.43, 0.25, 0, 0.23 + 0.0015, 0.01 - 0.0125, 0.12);
  });
}

/** 法檯用的低矮斜放螢幕，最高只有 17 公分 */
export function lowMonitor(b: Builder, x: number, z: number, top: number, turn = 0) {
  b.at(x, top, z, turn, () => {
    b.box('black', 0.3, 0.02, 0.16, 0, 0.01, 0.02);
    b.box('black', 0.38, 0.24, 0.02, 0, 0.09, 0, { x: 0.96 });
    transcript(b, 0.35, 0.21, 0, 0.09 + 0.0095, -0.0065, 0.96);
  });
}

export function microphone(b: Builder, x: number, z: number, top = DESK_TOP) {
  b.at(x, top, z, 0, () => {
    b.cylinder('black', 0.045, 0.02, 0, 0.01, 0);
    const neck = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0, 0.2, 0.02), new THREE.Vector3(0, 0.23, -0.1));
    b.add('black', new THREE.TubeGeometry(neck, 8, 0.005, 6), 0, 0, 0);
    b.cylinder('black', 0.011, 0.05, 0, 0.231, -0.12, { x: 1.4 });
  });
}

export function gavelBlock(b: Builder, x: number, z: number, top: number) {
  b.at(x, top, z, 0.5, () => b.cylinder('walnut', 0.06, 0.025, 0, 0.0125, 0));
}
/** 法槌。原點在握柄尾端，抬起時繞 X 軸轉 */
export const GAVEL_GRIP = { y: 0.052, z: -0.24, turn: 0.5 };
export function gavel(b: Builder) {
  b.cylinder('walnut', 0.026, 0.09, 0, 0, 0.24, { z: Math.PI / 2 });
  b.cylinder('oak', 0.009, 0.22, 0, 0, 0.11, { x: Math.PI / 2 });
}

/** 旋轉椅。人物的骨盆就在原點上方，椅背要在後面。tall 是法官的高背椅 */
export function chair(b: Builder, tall: boolean) {
  const back = tall ? 0.8 : 0.52;
  b.box('leather', 0.5, 0.09, 0.48, 0, SEAT_TOP - 0.045, 0.01);
  b.box('leather', tall ? 0.52 : 0.46, back, 0.07, 0, 0.55 + back / 2, -0.29 - back * 0.05, { x: -0.1 });
  for (const s of [-1, 1]) {
    b.box('black', 0.045, 0.03, 0.26, s * 0.28, 0.66, -0.08);
    b.box('black', 0.03, 0.24, 0.04, s * 0.28, 0.54, -0.12);
  }
  b.box('black', 0.6, 0.02, 0.2, 0, SEAT_TOP - 0.095, -0.08);
  b.cylinder('metal', 0.028, 0.28, 0, 0.22, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.box('metal', 0.045, 0.03, 0.28, Math.sin(a) * 0.14, 0.075, Math.cos(a) * 0.14, { y: a });
    b.cylinder('black', 0.028, 0.05, Math.sin(a) * 0.27, 0.028, Math.cos(a) * 0.27, { x: Math.PI / 2 });
  }
  contact(b, 0.3, 0.3);
}

export function longSeat(b: Builder, length: number) {
  b.box('oak', length, 0.04, 0.42, 0, SEAT_TOP - 0.02, 0);
  b.box('oak', length, 0.34, 0.03, 0, 0.72, -0.23, { x: -0.12 });
  const legs = Math.max(2, Math.round(length / 1.4) + 1);
  for (let i = 0; i < legs; i++) {
    const x = (i / (legs - 1) - 0.5) * (length - 0.16);
    b.box('walnut', 0.045, SEAT_TOP - 0.04, 0.38, x, (SEAT_TOP - 0.04) / 2, 0);
    b.box('walnut', 0.045, 0.5, 0.035, x, 0.66, -0.2, { x: -0.12 });
  }
  contact(b, length, 0.42);
}

/** 門，貼在牆面前，正面朝 +Z。leaves 是門扇數 */
export function door(b: Builder, width: number, height: number, leaves: 1 | 2) {
  const w = width / leaves;
  for (let i = 0; i < leaves; i++) {
    const x = (i + 0.5) * w - width / 2;
    b.box('walnut', w - 0.006, height, 0.05, x, height / 2, 0.02);
    b.box('oak', w - 0.24, height * 0.46, 0.012, x, height * 0.7, 0.05);
    b.box('oak', w - 0.24, height * 0.3, 0.012, x, height * 0.24, 0.05);
    const side = leaves === 1 || i === 0 ? 1 : -1;
    b.box('metal', 0.025, 0.2, 0.045, x + side * (w / 2 - 0.06), 1.02, 0.07);
  }
  for (const s of [-1, 1]) b.box('oak', 0.06, height + 0.06, 0.08, s * (width / 2 + 0.03), (height + 0.06) / 2, 0.02);
  b.box('oak', width + 0.12, 0.06, 0.08, 0, height + 0.03, 0.02);
}

/** 欄杆，從 (−length/2) 到 (+length/2) */
export function railing(b: Builder, length: number, height: number, x: number) {
  b.box('oak', length, 0.05, 0.08, x, height - 0.025, 0);
  b.box('walnut', length, 0.05, 0.05, x, 0.1, 0);
  const n = Math.round(length / 0.16);
  for (let i = 0; i <= n; i++) {
    const end = i === 0 || i === n;
    b.box('walnut', end ? 0.06 : 0.028, height - 0.06, end ? 0.06 : 0.028, x + (i / n - 0.5) * (length - 0.06), (height - 0.06) / 2 + (end ? 0 : 0.05), 0);
  }
}
