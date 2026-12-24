import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import source from '../tools/cast.json';
import { CAST } from '../src/content/cast.ts';
import { devPage, sameNode } from '../src/ui/route.ts';

const avatars: Record<string, { src: string; robe?: boolean }> = source.avatars;
const models = new URL('../public/models/', import.meta.url);

describe('角色', () => {
  it('名單與模型對照一致', () => {
    expect(CAST.map((c) => c.id).sort()).toEqual(Object.keys(avatars).sort());
  });
  it('有法袍的模型都有職務，沒有的都沒有', () => {
    for (const c of CAST) expect(Boolean(c.duty), c.id).toBe(Boolean(avatars[c.id]!.robe));
  });
  it('模型、動作與授權檔都在', () => {
    const [both, male] = [source.animations['共用（自動取 m_ 與 f_ 兩版）'], source.animations['只有男版']];
    const want = [
      ...CAST.flatMap((c) => [`hi/${c.id}.glb`, `lo/${c.id}.glb`]),
      ...both.flatMap((a) => [`anim/m_${a}.glb`, `anim/f_${a}.glb`]), ...male.map((a) => `anim/m_${a}.glb`),
      'LICENSE-Rocketbox.md',
    ];
    expect(want.filter((f) => !fs.existsSync(new URL(f, models)))).toEqual([]);
  });
});

it('開發頁可用查詢參數或錨點開啟', () => {
  expect(devPage('?dev=cast', '')).toEqual({ page: 'cast' });
  expect(devPage('', '#dev-cast')).toEqual({ page: 'cast' });
  expect(devPage('', '')).toBeNull();
  expect(devPage('?dev=cast', '#home')).toBeNull();
  expect(devPage('', '#dev-node-D.ev.040')).toEqual({ page: 'node', node: 'D.ev.040' });
  expect(sameNode('D.ev.040', 'D-ev-040')).toBe(true);
});
