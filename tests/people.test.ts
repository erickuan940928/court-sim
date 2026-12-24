import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CAST } from '../src/content/cast.ts';
import { clipNames, COURT_PLACES, JUDGES } from '../src/scene/people.ts';

describe('法庭上的人', () => {
  it('每個人都在角色名單裡，沒有重複，也沒有兩個人坐同一個位置', () => {
    const ids = COURT_PLACES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [...ids, ...JUDGES]) expect(CAST.some((c) => c.id === id), id).toBe(true);
    expect(new Set(COURT_PLACES.map((p) => p.at.join())).size).toBe(ids.length);
  });
  it('會用到的動作檔都在', () => {
    for (const sex of ['m', 'f'] as const) for (const name of clipNames(sex, ['table', 'chair'])) {
      expect(fs.existsSync(new URL(`../public/models/anim/${sex}_${name}.glb`, import.meta.url)), name).toBe(true);
    }
  });
});
