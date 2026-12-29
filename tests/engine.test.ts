import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { person } from '../src/content/names.ts';
import { BOOK } from '../src/content/story.ts';
import { Book, choose, next, resume, rolesIn, start, visibleDocs, walkTo, type Step, type Story } from '../src/engine/engine.ts';
import { Saves, type Box } from '../src/engine/save.ts';
import { apply, freshState, test as holds } from '../src/engine/state.ts';
import type { Node } from '../src/engine/types.ts';

/** 一直按繼續，遇到選項就依序選 */
function play(picks: string[], until = 'END'): Step[] {
  const out = [start(BOOK, 'demo', { random: () => 0 })];
  while (out.at(-1)!.node && out.at(-1)!.node!.id !== until) {
    const s = out.at(-1)!;
    out.push(s.node!.choices ? choose(BOOK, s.game, picks.shift()!) : next(BOOK, s.game));
  }
  return out;
}
const at = (steps: Step[], id: string) => steps.find((s) => s.node?.id === id)!;
const GOOD = ['gavel-first', 'uncuff', 'sit', 'overrule', 'speak-first'];

describe('條件與效果', () => {
  it('同一個物件的鍵要全部成立', () => {
    const s = freshState('A');
    apply([{ set: ['f.a', true] }, { add: ['score.guilt', 2] }, { set: ['ev.E4.admitted', true] }], s, () => {});
    expect(holds({ flag: 'f.a', gte: ['score.guilt', 2], eq: ['ev.E4.admitted', true] }, s)).toBe(true);
    expect(holds({ flag: 'f.a', gte: ['score.guilt', 3] }, s)).toBe(false);
    expect(holds({ any: [{ flag: 'f.b' }, { flag: 'f.a' }], not: { flag: 'f.b' }, all: [{ flag: 'f.a' }] }, s)).toBe(true);
  });
});

describe('示範劇情', () => {
  it('五個決定，25～30 格，紀錄順序正確', () => {
    const steps = play([...GOOD]);
    const { game } = steps.at(-1)!;
    expect(steps.length - 1).toBeGreaterThanOrEqual(25);
    expect(steps.length - 1).toBeLessThanOrEqual(31);
    expect(game.state.choices.map((c) => c.verdict)).toEqual(['ok', 'ok', 'discretion', 'ok', 'ok']);
    const i = game.log.findIndex((l) => l.kind === 'ruling');
    expect(game.log[i]!.text).toBe('異議駁回，證人請回答。');
    expect(game.log[i + 1]).toMatchObject({ kind: 'say', who: 'witness_cai' });
  });
  it('異議三種結果，後面的證詞、筆錄、結尾都不同', () => {
    const runs = ['sustain', 'overrule', 'late'].map((o) => play(GOOD.map((p) => (p === 'overrule' ? o : p))));
    const says = runs.map((r) => r.at(-1)!.game.log.map((l) => l.text).join());
    const papers = runs.map((r) => visibleDocs(BOOK.story('demo'), r.at(-1)!.game.state).map((d) => d.id).join());
    expect(new Set(says).size).toBe(3);
    expect(papers).toEqual(['demo.indictment,demo.roll,demo.cai.b', 'demo.indictment,demo.roll,demo.cai.a', 'demo.indictment,demo.roll,demo.cai.c']);
    expect(visibleDocs(BOOK.story('demo'), start(BOOK, 'demo').game.state)).toHaveLength(2);
  });
  it('不停留的格不會停下來，也不會重做 if 不成立的格', () => {
    const steps = play(['gavel-first', 'uncuff', 'stand', 'overrule', 'speak-first']);
    expect(steps.some((s) => s.node?.id === 'D.end.038')).toBe(false);
    expect(steps.flatMap((s) => s.entered)).toContain('D.end.038');
    expect(steps.flatMap((s) => s.entered)).not.toContain('D.case.040');
  });
  it('每一步都不會改到上一步的狀態', () => {
    const a = start(BOOK, 'demo');
    const before = JSON.stringify(a.game);
    next(BOOK, a.game);
    expect(JSON.stringify(a.game)).toBe(before);
  });
  it('要載入的人', () => expect(rolesIn(BOOK.story('demo'))).toHaveLength(17));
});

describe('起立坐下（G8 第 5 點）', () => {
  const stands = (s: Step, id: 'defendant' | 'prosecutor' | 'defender' | 'clerk') => s.game.state.view.posture[id] === 'stand';
  it('全體起立時法官坐著，請坐後都坐下', () => {
    const steps = play([...GOOD]);
    const up = at(steps, 'D.open.020').game.state.view.posture;
    expect(up).toMatchObject({ presiding: 'sit', judge_a: 'sit', clerk: 'stand', citizen_6: 'stand', bailiff: 'stand' });
    expect(at(steps, 'D.open.040').game.state.view.posture).toMatchObject({ clerk: 'sit', citizen_6: 'sit', bailiff: 'stand' });
  });
  it('說話時起立，連續兩格沒說話才坐下', () => {
    const steps = play([...GOOD]);
    expect(stands(at(steps, 'D.ev.050'), 'prosecutor')).toBe(true);
    expect(stands(at(steps, 'D.ev.060'), 'prosecutor')).toBe(true);
    expect(stands(at(steps, 'D.ev.070'), 'prosecutor')).toBe(true);
    expect(stands(at(steps, 'D.ev.110'), 'prosecutor')).toBe(false);
  });
  it('許可坐著回答後就不再自動起立；不許可就站著', () => {
    const sit = play([...GOOD]);
    expect(stands(at(sit, 'D.case.030'), 'defendant')).toBe(true);
    expect(stands(at(sit, 'D.case.040'), 'defendant')).toBe(false);
    expect(stands(at(sit, 'D.case.050'), 'defendant')).toBe(false);
    const stand = play(['gavel-first', 'uncuff', 'stand', 'overrule', 'speak-first']);
    expect(stands(at(stand, 'D.case.050'), 'defendant')).toBe(true);
    expect(stands(at(stand, 'D.case.060'), 'defendant')).toBe(false);
  });
  it('離場的人從畫面狀態裡消失', () => {
    const { view } = at(play([...GOOD]), 'D.end.010').game.state;
    expect('witness_cai' in view.seats || 'witness_cai' in view.posture || 'witness_cai' in view.mood).toBe(false);
  });
});

describe('存檔', () => {
  const box = (): Box & { data: Map<string, string> } => {
    const data = new Map<string, string>();
    return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
  };
  it('每一格存了再讀，都回到同一格、同一個畫面', () => {
    const b = box();
    const saves = new Saves(() => b, BOOK);
    for (const s of play(GOOD.map((p) => p))) {
      saves.save(s.game);
      const back = saves.load().ok!;
      expect(back).toEqual(s.game);
      expect(resume(BOOK, back)).toMatchObject({ cues: [], fade: false });
    }
  });
  it('壞掉、版本不合、格不存在、選項不存在、沒有空間，都不會出錯', () => {
    const b = box();
    const saves = new Saves(() => b, BOOK);
    expect(saves.load()).toEqual({ problem: 'none' });
    const { game } = play([...GOOD]).at(-1)!;
    const wrong: unknown[] = [
      { version: 1, game }, { version: 2 }, { version: 2, game: { ...game, node: 'D.nope' } }, { version: 2, game: { ...game, chapter: 'x' } },
      { version: 2, game: { ...game, state: {} } }, { version: 2, game: { ...game, state: { ...game.state, choices: [{ node: 'D.open.030', choice: 'x' }] } } }, null, 3,
    ];
    for (const w of ['{', ...wrong.map((x) => JSON.stringify(x))]) {
      b.data.set('court-sim.save', w);
      expect(saves.load(), w.slice(0, 40)).toEqual({ problem: 'broken' });
    }
    const none = new Saves(() => { throw new Error('不能用'); }, BOOK);
    expect(none.save(game)).toBe(false);
    expect(none.load().ok).toBeUndefined();
    expect(none.loadOptions()).toEqual({});
  });
});

describe('走到指定的格', () => {
  it('每一格都走得到', () => {
    for (const n of BOOK.story('demo').nodes) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id);
    expect(walkTo(BOOK, 'nope')).toBeUndefined();
  });
});

describe('迴圈', () => {
  const story = (nodes: Node[]): Story => ({ chapter: { id: 't', title: 't', brief: 't', order: 0, me: 'presiding', start: nodes[0]!.id, date: '2027-01-01', cast: {}, audience: 0 }, nodes, docs: [] });
  it('停不下來時丟出錯誤，不會當掉', () => {
    expect(() => start(new Book([story([{ id: 'a', next: 'a' }])]), 't')).toThrow('停不下來');
  });
});

describe('檔案', () => {
  it('型別和文件相同，附的劇本沒有改過', () => {
    const file = (p: string) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
    const sha = (p: string) => createHash('sha256').update(file(p)).digest('hex');
    expect(sha('src/content/demo.ts')).toBe('b6758ac361bc9058b938bd76f2cf2cda88403898d7704f2df0846a57c91b0f9e');
    expect(sha('src/content/j2.ts')).toBe('a92d2ddd053f853b83ea9f5d8c1533d636e8f2d81a2e316cf6809d83f2b2c451');
    expect(sha('src/content/j1.ts')).toBe('96545fa445ee2d25ac825c8399c1fd577a30d95af5e379a7ef7a41e94fad5669');
    expect(sha('src/content/j3.ts')).toBe('3088574e0d1df93c93b0937c38cec447e44ff54b8afee37c3b2b585cae335c1d');
    expect(sha('src/content/j4.ts')).toBe('5dfafb7ed1958e29b799319182f3ae0401b4c4c12d1242984165f49a15de4816');
    expect(sha('src/content/j5.ts')).toBe('80340ca50722164f6ecc784ff6acb9089e27813cfaf7f335d1b47472e606dbe3');
    expect(sha('src/content/k1.ts')).toBe('e05d5b958a7f12e9f5b17a3ab3d81f500812060e05964d7b49cda33b9162b6d8');
    expect(sha('src/content/k2.ts')).toBe('2abd6fce63037335c49f728b1fbdd9208966346da9f2d2897a692f0cbb207c5c');
    expect(sha('src/content/k3.ts')).toBe('a66986008770faa88307d5b82106514b1a2666dc4524d1c2d7f71e749acc1f3b');
    expect(sha('src/content/k4.ts')).toBe('636928b8c41256a7c11472b5d9575faef9172831fb9c402ca181a9b95f692dc2');
    expect(sha('src/content/k5.ts')).toBe('faf07bd75e1fa3155e98c40580aa2b40439e8224ff1db09b383aa8cbe5a503fa');
    expect(sha('src/rules/verdict.ts')).toBe('b1251678f3a3f38876836eacc0b5f55bd0a9656517bec4f8d8b3ce06b335a8f7');
    expect(sha('src/content/reuse.ts')).toBe('1afc4c4985470e45255e72f2b24e492d0ea87a6151a3cbb82422800c4167cae7');
    expect(sha('src/content/people.ts')).toBe('6a4b156f8ec175439f31c95198fe4637c5799473cc6f9f20e904fb0f04fc4403');
    expect(file('src/engine/types.ts')).toContain(/```ts\n([\s\S]*?)```/.exec(file('docs/ENGINE.md'))![1]!);
  });
  it('姓名與職稱', () => {
    expect(person('witness_cai')).toEqual({ plate: '蔡萬壽', title: '證人', record: '證人蔡萬壽', judge: false });
    expect(person('presiding', true)).toEqual({ plate: '審判長', title: '你', record: '審判長', judge: true });
    expect(person('prosecutor')).toMatchObject({ plate: '梁書瑜', title: '檢察官', record: '檢察官' });
  });
});
