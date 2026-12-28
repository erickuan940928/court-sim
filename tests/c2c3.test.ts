// 書記官線第二、三章（CASE C36、C37）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, visibleDocs } from '../src/engine/engine.ts';
import { apply, fill, freshState, type State } from '../src/engine/state.ts';
import { dice, epilogue, run as rules } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Truth = State['truth']; type F = Record<string, unknown>;
const from = (id: 'C2' | 'C3', truth: Truth, seed = 0, change: Record<string, F> = {}) => { const s = freshState(truth); s.seed = seed; apply(BOOK.story(id).chapter.init, s, () => {}); for (const [k, v] of Object.entries(change)) s.f[k] = { ...(s.f[k] as F), ...v }; return s; };
const run = (id: 'C2' | 'C3', state: State, picks: Picks = {}) => { const steps = play(id, picks, structuredClone(state)); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const WORST: Picks = { 'open.020': 'full', 'open.090': 'tail', 'favor.020': 'cut', 'ruan.030': 'threat', 'ruan.070': 'after', 'ruan.110': 'say', 'cai.020': 'exact', 'cai.050': 'him', 'cai.100': 'none', 'gao.040': 'last', 'fang.020': 'guess', 'hush.040': 'hide', 'juror.020': 'guess', 'end.040': 'fake', 'end.090': 'plead' };
const screen = (r: ReturnType<typeof run>, node: string) => r.steps.find((x) => x.game.node === node)!.game.state.view.record!;

describe('書記官線第二章', () => {
  it('照原話記：沒有瑕疵，螢幕和案卷都一樣', () => {
    const r = run('C2', from('C2', 'A')); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.path).toContain('favor.030'); expect(run('C2', from('C2', 'A'), { 'open.090': 'cut' }).path).toContain('favor.035'); expect(screen(r, 'C2.cai.030').at(-1)).toBe('十點出頭，隔壁有人吵架，還有「鏗」一聲'); expect(screen(r, 'C2.end.100').at(-1)).toContain('我沒有殺人');
    const docs = visibleDocs(BOOK.story('C2'), r.s).map((d) => d.id); expect(docs).toEqual(expect.arrayContaining(['c1.prep', 'c2.d1', 'c2.d2', 'c2.d3', 'c2.d4'])); expect(JSON.stringify(r.s.view.record)).not.toContain('{');
  });
  it('記錯：螢幕照你選的字；蓋掉的那一行不見了；造假會被當場擋下來', () => {
    const r = run('C2', from('C2', 'B'), WORST); expect(mine(r.steps)).toEqual({ errors: ['ERR_FALSE_RECORD', 'ERR_FALSE_RECORD'], flaws: 13 });
    expect(screen(r, 'C2.ruan.070').at(-1)).toContain('打得更兇'); expect(screen(r, 'C2.ruan.085').join('')).not.toContain('打得更兇'); expect(screen(r, 'C2.gao.045').join('')).not.toContain('不記得'); expect(screen(r, 'C2.favor.050').join('')).not.toContain('警詢');
    expect(r.path).toEqual(expect.arrayContaining(['end.070', 'end.075', 'juror.040'])); expect(r.s.f['c2']).toMatchObject({ strike: 'cut', end: 'fake' });
  });
  it('書記官自己不在畫面裡；第二章接第三章；隨機玩 500 次', () => {
    const r = run('C2', from('C2', 'C')); expect(r.steps.every((x) => !x.game.state.view.seats.clerk)).toBe(true); expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('C3');
    randomPlays('C2', 500, [from('C2', 'A'), endOf(run('C2', from('C2', 'B'), WORST).steps)], 20270608);
  });
});

describe('書記官線第三章', () => {
  it('判決不看筆錄記得好不好，也不看真相；三分之一無罪', () => {
    const verdict = (s: State) => { for (const e of rules.trialC(s)) apply([e], s, () => {}); return `${s.verdict!.luo} ${s.sentence?.total}`; };
    const list = [0, 1, 2, 3, 4, 5].map((n) => { const [a, b] = (['A', 'C'] as const).map((t) => verdict(from('C3', t, n))); expect(a).toBe(b); expect(verdict(from('C3', 'B', n, { c2: { last: 'plead', face: 'him' } }))).toBe(a); return a; });
    expect(list.map((x) => x!.split(' ')[0])).toEqual(['none', 'murder', 'murder', 'none', 'murder', 'murder']); expect(new Set(list).size).toBeGreaterThan(2); expect(list.join()).not.toContain('death'); expect(dice({ seed: 4 } as never)).toEqual({ shift: 2, ask: 'years' });
  });
  it('都沒有記錯：不用更正；無罪由檢察官上訴，結局有八項對照', () => {
    const r = run('C3', from('C3', 'C', 0)); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.path).toEqual(expect.arrayContaining(['play.030', 'hear.120', 'say.060', 'up.040', 'up.050', 'high.025'])); expect(r.path).not.toContain('hear.090'); expect(r.path).not.toContain('up.010');
    const { record, match } = BOOK.story('C3').ending!; expect(record!.length).toBe(9); for (const x of record!) expect(fill(x.wrote, r.s)).not.toBe(''); expect(match.length).toBe(5); expect(epilogue(r.s).courts.map((c) => c.result)).toEqual(['沈柏舟無罪。', '上訴駁回，維持第一審的判決。']);
  });
  it('有罪：看守所轉來的上訴狀沒有過期，走到第三審', () => {
    const r = run('C3', from('C3', 'A', 1)); expect(r.path).toEqual(expect.arrayContaining(['play.020', 'say.050', 'up.010', 'up.020', 'high.020'])); expect(r.path).not.toContain('up.040'); expect(epilogue(r.s).courts).toHaveLength(3); expect(epilogue(r.s).courts[1]!.result).toContain('維持第一審');
  });
  it('三章接起來：記錯的地方在錄音裡一個一個被找出來，更正以後留在卷裡', () => {
    const one = endOf(play('C1', { 'rec.020': 'hope' })), two = endOf(play('C2', WORST, one)), steps = play('C3', { 'tidy.010': 'pile', 'seal.010': 'stamp', 'play.040': 'sneak', 'hear.090': 'over', 'give.010': 'copy', 'typo.020': 'self', 'post.010': 'late' }, two); steps.forEach(clean); const path = via(steps).map((x) => x.slice(3)), s = endOf(steps);
    expect(path).toEqual(expect.arrayContaining(['hear.020', 'hear.030', 'hear.040', 'hear.050', 'hear.060', 'hear.070', 'hear.080', 'hear.110', 'high.030', 'seal.030', 'play.070'])); expect(path).not.toContain('hear.120');
    expect(docBody(visibleDocs(BOOK.story('C3'), s).find((d) => d.id === 'c3.fix')!, s)).toHaveLength(6); expect(epilogue(s).notes.join('')).toContain('核對錄音');
  });
  it('其他角色的算法沒有變；沒有第四章；隨機玩 600 次', () => {
    expect(chapterAfter(BOOK, run('C3', from('C3', 'B', 2)).steps.at(-1)!.game)).toBeUndefined();
    randomPlays('C3', 600, [from('C3', 'A', 1), from('C3', 'B', 0, { c2: { cai: 'exact', last: 'plead' }, c1: { rec: 'hope' } }), from('C3', 'C', 5)], 20270611);
  });
});
