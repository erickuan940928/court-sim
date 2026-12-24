import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SEES } from '../src/engine/sight.ts';
import { ROUTES, SEATS, type SeatId } from '../src/scene/layout.ts';
import { clipNames, gallerySpot } from '../src/scene/people.ts';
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
      const { at } = SEATS[seat as SeatId];
      expect(points.at(-1), seat).toEqual([at[0], at[2]]);
    }
  });
  it('看著某個座位的鏡位，直式一定看得到那個座位', () => {
    for (const [cam, { to }] of Object.entries(SHOTS)) if (typeof to === 'string') expect(SEES[cam as keyof typeof SEES], cam).toContain(to);
  });
});
