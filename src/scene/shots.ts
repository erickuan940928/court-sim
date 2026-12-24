// 鏡位表（docs/SCENES.md S7）。只算數字，不碰 three，方便測試。
import { facePoint, type SeatId, type Vec3 } from './layout.ts';

export type ShotId = 'bench' | 'judges' | 'gallery' | 'defense' | 'witness' | 'prosecutor' | 'defender' | 'defendant' | 'victim';

interface Shot {
  from: Vec3;
  /** 看向固定點，或某個座位上的臉 */
  to: Vec3 | SeatId;
  /** 垂直視角：橫式、直式 */
  fov: [landscape: number, portrait: number];
  /** 看向點往下移，讓臉落在畫面上方 */
  lift?: true;
}

export const SHOTS: Record<ShotId, Shot> = {
  bench: { from: [0, 1.95, -9.2], to: [0, 0.95, -2.5], fov: [50, 62] },
  judges: { from: [0, 1.7, -3.2], to: [0, 1.35, -7.9], fov: [42, 60] },
  gallery: { from: [0, 2.6, 6.3], to: [0, 0.95, -6], fov: [50, 62] },
  defense: { from: [-0.6, 1.5, -4.6], to: [-3.65, 1.2, -3.5], fov: [42, 60], lift: true },
  witness: { from: [0.9, 1.5, -4.9], to: 'witness', fov: [36, 46], lift: true },
  prosecutor: { from: [0.7, 1.5, -4.5], to: 'prosecutor', fov: [36, 46], lift: true },
  defender: { from: [-0.7, 1.5, -4.5], to: 'defender', fov: [36, 46], lift: true },
  defendant: { from: [-0.7, 1.5, -3.2], to: 'defendant', fov: [36, 46], lift: true },
  victim: { from: [1.1, 1.45, -1.9], to: 'participant', fov: [36, 46], lift: true },
};
export const SHOT_IDS = Object.keys(SHOTS) as ShotId[];

export interface Pose { from: Vec3; to: Vec3; fov: number }

/** face：人物實際的臉部位置；沒有人物時用座位表的預設臉高 */
export function shotPose(id: ShotId, portrait: boolean, face?: Vec3): Pose {
  const shot = SHOTS[id];
  const fov = shot.fov[portrait ? 1 : 0];
  const to: Vec3 = typeof shot.to === 'string' ? [...(face ?? facePoint(shot.to))] : [...shot.to];
  if (shot.lift) {
    const distance = Math.hypot(to[0] - shot.from[0], to[1] - shot.from[1], to[2] - shot.from[2]);
    to[1] -= distance * Math.tan((fov * Math.PI) / 360) * (portrait ? 0.42 : 0.22);
  }
  return { from: [...shot.from], to, fov };
}

export function blendPose(a: Pose, b: Pose, t: number): Pose {
  const k = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  const mix = (x: number, y: number) => x + (y - x) * k;
  const mix3 = (p: Vec3, q: Vec3): Vec3 => [mix(p[0], q[0]), mix(p[1], q[1]), mix(p[2], q[2])];
  return { from: mix3(a.from, b.from), to: mix3(a.to, b.to), fov: mix(a.fov, b.fov) };
}
