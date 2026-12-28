// 國民法官線第三、四章（CASE C40、C41）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { NOTES, TOPICS } from '../src/content/n3.ts';
import { chapterAfter, visibleChoices } from '../src/engine/engine.ts';
import { apply, fill, freshState, test, type State } from '../src/engine/state.ts';
import { epilogue, nine, run as rules } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Truth = 'A' | 'B' | 'C';
const from = (id: 'N3' | 'N4', truth: Truth, seed = 0, n2: Record<string, unknown> = {}) => { const s = freshState(truth); s.seed = seed; apply(BOOK.story(id).chapter.init, s, () => {}); Object.assign(s.f['n2'] as object, n2); return s; };
const run = (id: 'N3' | 'N4', state: State, picks: Picks = {}) => { const steps = play(id, picks, structuredClone(state)); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const at = (r: ReturnType<typeof run>, node: string) => r.steps.find((x) => x.game.node === node)!;
/** 直接算：玩家說動了誰、投什麼 */
const count = (seed: number, sway: Record<string, string>, vote: 'murder' | 'none', death = false, pen: 'life' | number = 15) => {
  const s = from('N4', 'C', seed), go = (id: string) => apply([{ run: id as never }], s, () => {}); go('trialN'); Object.assign(s.f['n4'] as object, { sway, my: { luo: vote, he: vote, death, penLuo: pen, penHe: pen, total: 24 } });
  for (const x of ['crime.luo', 'crime.he', 'dayN']) go(x); if (s.verdict!.luo === 'none') return 'none';
  if ((s.f['n3'] as { ask: string }).ask === 'death') go('deathN'); if (!(s.f['n4'] as { dead?: boolean }).dead) { go('pen.luo'); go('pen.he'); } go('range'); if ((s.f['j5'] as { sum: string }).sum === 'years') go('total'); return s.sentence!.total;
};

describe('國民法官線第三章', () => {
  it('照規則做沒有瑕疵；從自己的四句筆記裡挑；接第四章', () => {
    const r = run('N3', from('N3', 'A')); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.path).toEqual(expect.arrayContaining(['web.050', 'fang.030', 'man.040', 'told.020'])); expect(r.path).not.toContain('told.030');
    for (const k of TOPICS) expect(NOTES[k].length).toBeGreaterThanOrEqual(3);
    const a = at(r, 'N3.sort.020'), b = at(r, 'N3.sort.030'); expect(visibleChoices(a.node!, a.game.state)).toHaveLength(4); expect(visibleChoices(b.node!, b.game.state)).toHaveLength(3);
    expect(r.steps.every((x) => !x.game.state.view.seats.reserve_1 && !x.game.state.view.seats.citizen_5)).toBe(true); expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('N4');
  });
  it('查過網路，早上才會問到；做得不好的每一項都有人接住', () => {
    const r = run('N3', from('N3', 'B', 1, { web: 'look' }), { 'web.020': 'hide', 'fang.020': 'fake', 'shen.070': 'swear', 'man.030': 'tell', 'told.030': 'no' });
    expect(mine(r.steps)).toEqual({ errors: [], flaws: 5 }); expect(r.path).toEqual(expect.arrayContaining(['web.040', 'fang.040', 'shen.090', 'man.060', 'told.050']));
  });
  it('求刑每局不同，和真相無關；隨機玩 500 次', () => {
    const ask = (seed: number, t: Truth) => { const s = from('N3', t, seed); apply([{ run: 'askN' }], s, () => {}); return (s.f['n3'] as { ask: string }).ask; };
    for (const seed of [0, 1, 2, 3, 4, 5, 6, 7, 8]) { expect(ask(seed, 'A')).toBe(seed < 3 ? 'death' : 'life'); expect(ask(seed, 'C')).toBe(ask(seed, 'A')); }
    randomPlays('N3', 500, [from('N3', 'A'), from('N3', 'C', 4, { web: 'look', slip: 'write' })], 20270610);
  });
});

describe('國民法官線第四章', () => {
  it('玩家的一票真的算進去', () => {
    expect([count(0, {}, 'murder'), count(0, {}, 'none')]).toEqual([24, 'none']);                                             // 五票，差你一票
    expect([count(1, {}, 'none'), count(1, { 1: 'doubt' }, 'none'), count(1, { 1: 'doubt' }, 'murder')]).toEqual([24, 'none', 24]);   // 六票，要說動一個人
    expect([count(5, { 1: 'doubt', 2: 'doubt' }, 'none'), count(5, { 1: 'doubt', 2: 'doubt', 4: 'doubt' }, 'none')]).toEqual([24, 'none']);   // 八票，三個人都要說動
    expect([count(4, {}, 'murder', false, 'life'), count(4, {}, 'murder', false, 15)]).toEqual(['life', 24]);                  // 無期徒刑也差你一票
  });
  it('死刑：檢察官求處、三位法官都同意，才差你一票；很少發生', () => {
    expect([count(2, {}, 'murder', true), count(2, {}, 'murder', false), count(2, { 2: 'doubt' }, 'murder', true), count(0, {}, 'murder', true), count(5, {}, 'murder', true)]).toEqual(['death', 24, 24, 24, 24]);
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => count(n, {}, 'murder', true) === 'death')).toEqual([2]);
  });
  it('表決板九票，玩家寫「你」；筆記支持的說法才說得動人', () => {
    const r = run('N4', from('N4', 'C', 1), { 'two.015': 'doubt_gao', 'one.015': 'sure_face', 'four.015': 'doubt_turn', 'vote.020': 'none', 'vote.040': 'none' }); expect(r.path).toEqual(expect.arrayContaining(['two.020', 'one.050', 'four.020', 'free.010'])); expect(r.path).not.toContain('pen.010');
    expect((r.s.f['n4'] as { sway: object }).sway).toEqual({ 2: 'doubt', 4: 'doubt' }); const votes = nine(r.s, 'luo'); expect(votes).toHaveLength(9); expect(votes.at(-1)).toMatchObject({ name: '你', judge: false, of: 'none' }); expect(votes.filter((v) => v.judge)).toHaveLength(3); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 });
    expect(epilogue(r.s).courts).toHaveLength(2);
  });
  it('做得不好：每一項都有人接住；洩漏、用網路上的話是違法', () => {
    const r = run('N4', from('N4', 'B', 0, { web: 'look', slip: 'write' }), { 'two.015': 'police', 'one.015': 'gut', 'four.015': 'web', 'push.020': 'give', 'home.010': 'vote', 'press.010': 'hint' });
    expect(mine(r.steps)).toEqual({ errors: ['ERR_OUTSIDE', 'ERR_LEAK', 'ERR_LEAK'], flaws: 3 }); expect(r.path).toEqual(expect.arrayContaining(['two.070', 'one.060', 'four.070', 'push.040', 'home.030', 'press.030']));
  });
  it('只認定一罪也走得到結局；死刑只從報紙知道', () => {
    const part = run('N4', from('N4', 'A', 3), { 'two.015': 'hear', 'one.015': 'hear', 'four.015': 'hear', 'vote.020': 'murder', 'vote.040': 'none' }); expect(part.s.verdict).toEqual({ luo: 'murder', he: 'none' }); expect((part.s.f['j5'] as { main: { all: string } }).main.all).toContain('被訴殺害何素雲的部分，無罪'); expect(epilogue(part.s).courts).toHaveLength(3);
    const dead = run('N4', from('N4', 'C', 2), { 'two.015': 'hear', 'one.015': 'hear', 'four.015': 'hear', 'vote.020': 'murder', 'vote.040': 'murder', 'death.030': 'yes' }); expect(dead.path).toEqual(expect.arrayContaining(['death.050', 'dead.010', 'yi.010'])); expect(dead.path).not.toContain('pen.040'); expect(epilogue(dead.s).courts.map((c) => c.court)).toContain('執行'); expect(dead.steps.every((x) => x.game.state.view.scene !== 'chamber')).toBe(true);
  });
  it('結局頁：筆記四項；評議的票數不寫出來；有罪、無罪都是裁量；隨機玩 600 次', () => {
    const { record, match, recordHead } = BOOK.story('N4').ending!, r = run('N4', from('N4', 'C', 4)); expect(record!.filter((x) => !x.if || test(x.if, r.s))).toHaveLength(4); expect(recordHead!.title).toBe('你的筆記'); for (const x of record!) expect(fill(x.wrote, r.s)).not.toMatch(/^$|\{/);
    const page = JSON.stringify([epilogue(r.s), match]); expect(page).not.toMatch(/[〇一二三四五六七八九\d] ?票/); for (const id of ['vote.020', 'vote.040', 'death.030', 'pen.040', 'sum.020']) expect(BOOK.node(`N4.${id}`).choices!.every((c) => c.verdict === 'discretion')).toBe(true);
    expect(JSON.stringify([BOOK.story('N3').nodes, BOOK.story('N4').nodes])).not.toContain('"truth"'); expect(chapterAfter(BOOK, r.steps.at(-1)!.game)).toBeUndefined(); expect(Object.keys(rules)).toEqual(expect.arrayContaining(['askN', 'trialN', 'dayN', 'deathN', 'sealN']));
    randomPlays('N4', 600, [from('N4', 'A', 0), from('N4', 'B', 2, { slip: 'write' }), from('N4', 'C', 5, { web: 'look' })], 20270611);
  });
});
