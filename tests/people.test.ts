import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLACES, SEES } from '../src/engine/sight.ts';
import { ROUTES, seatOf, type SeatId } from '../src/scene/layout.ts';
import { clipNames, gallerySpot, kindOf } from '../src/scene/people.ts';
import { BENCH, HALL, MEETING, OUTER } from '../src/scene/rooms-citizen.ts';
import { clockAngles } from '../src/scene/rooms.ts';
import { SHOTS } from '../src/scene/shots.ts';

describe('羈押審查庭的掛鐘', () => {
  const at = (date: string) => clockAngles(date).map((a) => Math.round((-a * 180) / Math.PI) % 360);
  it('照日期裡的時刻；沒寫就指 9:30', () => {
    expect(at('2026-10-18 23:10')).toEqual([335, 60]);
    expect(at('2026-10-19 03:20')).toEqual([100, 120]);
    expect(at('2026-10-19')).toEqual([285, 180]);
  });
});

describe('法庭上的人', () => {
  it('旁聽人有六個不同的位子', () => {
    const spots = [1, 2, 3, 4, 5, 6].map((i) => gallerySpot(`citizen_${i}`)!.at.join());
    expect(new Set(spots).size).toBe(6);
    expect(gallerySpot('reserve_1')).toBeUndefined();
  });
  it('會用到的動作檔都在', () => {
    for (const sex of ['m', 'f'] as const) for (const name of clipNames(sex, ['table', 'chair'])) {
      expect(fs.existsSync(new URL(`../public/models/anim/${sex}_${name}.glb`, import.meta.url)), name).toBe(true);
    }
  });
  it('每條路線都走到位子上', () => {
    for (const routes of Object.values(ROUTES)) for (const [seat, points] of Object.entries(routes)) {
      if (!points) continue;
      const { at } = seatOf(seat as SeatId);
      expect(points.at(-1), seat).toEqual([at[0], at[2]]);
    }
  });
  it('每個場景的位子都有座標；選任會場的候選人用沒有桌子的坐姿', () => {
    for (const [scene, { seats }] of Object.entries(PLACES)) for (const seat of seats) expect(() => seatOf(seat), `${scene} ${seat}`).not.toThrow();
    expect([...PLACES.selection!.seats].sort()).toEqual([...Object.keys(HALL), 'hallChief'].sort());
    expect([...PLACES.briefing!.seats].sort()).toEqual([...Object.keys(MEETING), 'meetChief'].sort());
    for (const seat of [...Object.keys(BENCH), ...Object.keys(OUTER)]) expect(PLACES.courtCitizen!.seats, seat).toContain(seat);
    expect((['hall1', 'hall15', 'asked', 'waiting'] as const).map(kindOf)).toEqual(['chair', 'chair', 'chair', 'chair']);
    expect((['hallProsecutor', 'hallJudgeA', 'meet1', 'citizen1', 'reserve2', 'defender'] as const).map(kindOf)).toEqual(Array(6).fill('table'));
  });
  it('看著某個座位的鏡位，直式一定看得到那個座位', () => {
    for (const [cam, { to }] of Object.entries(SHOTS)) if (typeof to === 'string') expect(SEES[cam as keyof typeof SEES], cam).toContain(to);
  });
});
