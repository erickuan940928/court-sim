import { describe, expect, it } from 'vitest';
import { DESKS, SEATS, type Desk, type Seat } from '../src/scene/layout.ts';
import { levelsFor, settings, stepDown } from '../src/scene/quality.ts';
import { blendPose, SHOT_IDS, shotPose } from '../src/scene/shots.ts';

/** 點在畫面上的位置：中心是 0，邊緣是 ±1（x 向右、y 向上） */
function project(id: Parameters<typeof shotPose>[0], aspect: number, p: readonly number[]) {
  const { from, to, fov } = shotPose(id, aspect < 1);
  const sub = (a: readonly number[], b: readonly number[]) => a.map((v, i) => v - b[i]!);
  const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
  const unit = (a: number[]) => a.map((v) => v / Math.hypot(...a));
  const f = unit(sub(to, from));
  const r = unit([-f[2]!, 0, f[0]!]);
  const u = [r[1]! * f[2]! - r[2]! * f[1]!, r[2]! * f[0]! - r[0]! * f[2]!, r[0]! * f[1]! - r[1]! * f[0]!];
  const d = sub(p, from);
  const k = dot(d, f) * Math.tan((fov * Math.PI) / 360);
  return { x: dot(d, r) / k / aspect, y: dot(d, u) / k, front: k > 0 };
}
const LANDSCAPE = 16 / 9;
const PORTRAIT = 9 / 16;

describe('座標', () => {
  it('人物原點到桌子近緣都是 0.2', () => {
    const pairs: [Seat, Desk][] = [
      [SEATS.prosecutor, DESKS.prosecutor], [SEATS.defender, DESKS.defense], [SEATS.defendant, DESKS.defense],
      [SEATS.participant, DESKS.participant], [SEATS.companion, DESKS.participant],
    ];
    for (const [seat, desk] of pairs) expect(Math.abs(seat.at[0] - desk.at[0]) - desk.depth / 2).toBeCloseTo(0.2);
  });
});

describe('鏡位', () => {
  it('左右方向：旁聽席看檢察官在右，審判長看檢察官在左', () => {
    for (const aspect of [LANDSCAPE, PORTRAIT]) {
      expect(project('gallery', aspect, SEATS.prosecutor.at).x).toBeGreaterThan(0);
      expect(project('gallery', aspect, SEATS.defendant.at).x).toBeLessThan(0);
      expect(project('bench', aspect, SEATS.prosecutor.at).x).toBeLessThan(0);
      expect(project('bench', aspect, SEATS.defendant.at).x).toBeGreaterThan(0);
    }
  });
  it('審判長橫式視角同時看得到檢察官、應訊台、辯護人與被告', () => {
    for (const id of ['prosecutor', 'witness', 'defender', 'defendant'] as const) {
      const { at, face } = SEATS[id];
      const p = project('bench', LANDSCAPE, [at[0], at[1] + face, at[2]]);
      expect(p.front && Math.abs(p.x) < 1 && Math.abs(p.y) < 1, id).toBe(true);
    }
  });
  it('特寫鏡位的臉在畫面上半部', () => {
    for (const [shot, seat] of [['witness', 'witness'], ['prosecutor', 'prosecutor'], ['defender', 'defender'], ['defendant', 'defendant'], ['victim', 'participant']] as const) {
      const { at, face } = SEATS[seat];
      const p = [at[0], at[1] + face, at[2]];
      expect(project(shot, LANDSCAPE, p).y, shot).toBeCloseTo(0.22, 1);
      expect(project(shot, PORTRAIT, p).y, shot).toBeCloseTo(0.42, 1);
    }
  });
  it('緩動從起點開始、到終點結束', () => {
    const [a, b] = [shotPose(SHOT_IDS[0]!, false), shotPose(SHOT_IDS[1]!, false)];
    expect(blendPose(a, b, 0)).toEqual(a);
    expect(blendPose(a, b, 1).from[2]).toBeCloseTo(b.from[2]);
  });
});

describe('畫質分級', () => {
  it('低於 24 fps 才降級，依序關陰影、降像素比', () => {
    expect(stepDown('high', 24, false)).toBe('high');
    expect(stepDown('high', 20, false)).toBe('medium');
    expect(settings('medium', false)).toEqual({ shadows: false, freezeGallery: false, pixelRatio: 2 });
    expect(stepDown('medium', 20, false)).toBe('low');
    expect(stepDown('low', 20, false)).toBe('lowest');
    expect(stepDown('lowest', 5, false)).toBe('lowest');
    expect(settings('lowest', true).freezeGallery).toBe(true);
  });
  it('手機沒有即時陰影，像素比最高 1.5', () => {
    for (const l of levelsFor(true)) expect(settings(l, true).shadows).toBe(false);
    expect(settings('medium', true).pixelRatio).toBe(1.5);
  });
});
