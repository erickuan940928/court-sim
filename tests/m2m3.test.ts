// 第二個案件「一張提款卡」第二、三章（P17b，CASE C48）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { ending } from '../src/content/m3.ts';
import { chapterAfter, choose, docBody, moves, next, seeded, start, visibleDocs, walkTo } from '../src/engine/engine.ts';
import { test as holds, type State } from '../src/engine/state.ts';
import { epilogue } from '../src/rules/verdict.ts';
import { toldM, upM, type Clues } from '../src/rules/card.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const first = (picks: Picks = {}, seed = 0) => endOf(play('M1', picks, undefined, seed));
const go = (m2: Picks = {}, m3: Picks = {}, m1: Picks = {}, seed = 0) => { const a = play('M2', m2, first(m1, seed)), b = play('M3', m3, endOf(a)); [...a, ...b].forEach(clean); return { a, b, s: endOf(b), path: [...via(a), ...via(b)] }; };
/** 換成指定的情節再算 */
const withM = (s: State, m: Clues, m3: Record<string, unknown> = {}): State => ({ ...s, f: { ...s.f, m, m3: { ...(s.f['m3'] as object), ...m3 } } });
const hand = (bad: number): Clues => ({ out: bad > 0, ask: bad > 1, loan: bad > 2, late: false });

describe('一張提款卡：第二、三章', () => {
  it('三章接得起來；妥當的選項沒有瑕疵；日期照順序；法檯上沒有別的法官', () => {
    const { a, b } = go(); expect(mine(a)).toEqual({ errors: [], flaws: 0 }); expect(mine(b)).toEqual({ errors: [], flaws: 0 });
    expect(chapterAfter(BOOK, play('M1').at(-1)!.game)?.chapter.id).toBe('M2'); expect(chapterAfter(BOOK, a.at(-1)!.game)?.chapter.id).toBe('M3'); expect(chapterAfter(BOOK, b.at(-1)!.game)).toBeUndefined();
    const d = [...a, ...b].map((x) => x.game.state.view.date); expect(d).toEqual([...d].sort());
    for (const x of [...a, ...b]) if (x.game.state.view.scene === 'court') for (const who of Object.keys(x.game.state.view.posture)) expect(who).not.toMatch(/presiding|judge_/);
  });
  it('第一章的決定留到第二章：律師、證人、調解、沒有准的證據', () => {
    const none = go({ 'loan.010': 'no', 'report.010': 'no', 'chat.010': 'no', 'past.010': 'out', 'pay.010': 'no' }, {}, { 'law.010': 'none', 'list.010': 'part', 'list.020': 'call', 'list.030': 'no', 'list.040': 'yes', 'list.050': 'no', 'pay.010': 'later' });
    expect(none.path).toEqual(expect.arrayContaining(['M2.open.060', 'M2.open.090', 'M2.su.050', 'M2.chat.040', 'M2.argue.030', 'M3.weigh.gap'])); expect(none.path).not.toContain('M2.court.030');
    for (const x of none.a) expect(Object.keys(x.game.state.view.posture)).not.toContain('defender');
    const ids = visibleDocs(BOOK.story('M3'), none.s).map((d) => d.id); for (const id of ['m2.chat', 'm2.loan', 'm2.report', 'm2.deal']) expect(ids).not.toContain(id);
    const all = go(); expect(all.path).toEqual(expect.arrayContaining(['M2.open.070', 'M2.open.080', 'M2.court.030', 'M2.argue.020'])); expect(all.path).not.toContain('M3.weigh.gap'); expect(all.path).not.toContain('M2.pay.010');
    const late = go({ 'pay.010': 'late' }, {}, { 'pay.010': 'price' }); expect(late.path).toContain('M3.write.020');
  });
  it('范育誠的話和真相無關：同一個情節、同樣的選擇，兩種真相走的格完全一樣', () => {
    for (let seed = 0; seed < 14; seed++) { const s = first({}, seed * 7 + 1); const run = (truth: 'A' | 'C') => { const a = play('M2', {}, { ...structuredClone(s), truth }); return [...via(a), ...via(play('M3', {}, endOf(a)))].join(); }; expect(run('A')).toBe(run('C')); }
  });
  it('主文：刑度、緩刑；低於下限的會改掉；案卷和畫面一致', () => {
    const main = (m3: Picks) => { const { s } = go({}, m3); const doc = docBody(visibleDocs(BOOK.story('M3'), s).find((d) => d.id === 'm3.paper')!, s).join(''); const text = (s.f['m3'] as { main: string }).main; expect(doc).toContain(text); return text; };
    expect(main({ 'how.010': 'clear' })).toBe('范育誠無罪。'); expect(main({ 'pen.010': 'p2', 'prob.010': 'no' })).toBe('范育誠幫助犯洗錢罪，處有期徒刑三月，併科罰金二萬元。');
    expect(main({ 'pen.010': 'p5', 'prob.010': 'pay' })).toBe('范育誠幫助犯洗錢罪，處有期徒刑五月，併科罰金三萬元。緩刑四年，每月賠償蘇玉琴三千元。');
    expect(go({}, { 'pen.010': 'p10', 'prob.010': 'plain' }).path).not.toContain('M3.comm.010');
  });
  it('上級審：理由清楚就維持；理由有問題或沒有查清楚，要看情節', () => {
    const g = go({}, { 'how.010': 'guilty', 'prob.010': 'no' }).s, c = go({}, { 'how.010': 'clear' }).s, up = (s: State, bad: number, m3 = {}) => { const u = upM(withM(s, hand(bad), m3)); return `${u.how} ${u.final}`; };
    expect([1, 2, 3].map((n) => up(g, n))).toEqual(['dismiss guilty', 'dismiss guilty', 'dismiss guilty']); expect([1, 2, 3].map((n) => up(c, n))).toEqual(['dismiss clear', 'dismiss clear', 'turn guilty']);
    expect([1, 2, 3].map((n) => up(g, n, { why: 'all' }))).toEqual(['turn clear', 'fix guilty', 'fix guilty']); expect([1, 2, 3].map((n) => up(c, n, { w: { out: 'skip' } }))).toEqual(['dismiss clear', 'turn guilty', 'turn guilty']);
    expect(up(g, 1, { prob: 'plain' })).toBe('none guilty');
    const gap = go({ 'report.010': 'no' }, { 'how.010': 'clear' }, { 'list.050': 'no' }).s; expect(upM(gap).why).toContain('報案紀錄');
  });
  it('結局頁：每一種結果都有對應的文字，情節列四項，沒有命案的內容', () => {
    const random = seeded(5), kinds = new Set<string>();
    for (let i = 0; i < 400; i++) {
      let carry: State | undefined; for (const id of ['M1', 'M2', 'M3']) { let s = start(BOOK, id, { random, ...(carry && { carry }) }); while (s.node) { const all = moves(s.node, s.game.state), pick = all[Math.floor(random() * all.length)]!; s = pick === null ? next(BOOK, s.game) : choose(BOOK, s.game, pick); } carry = s.game.state; }
      const s = carry!, story = epilogue(s), u = (s.f['m3'] as { up: { how: string; final: string } }).up; kinds.add(`${u.how} ${u.final} ${s.truth}`);
      const hit = ending.match.find((x) => holds(x.if, s))!.text; expect(hit).toContain(u.final === 'guilty' ? '判有罪' : '判無罪'); expect(story.courts.length).toBe(u.how === 'none' ? 1 : 2); expect(JSON.stringify([story, ending])).not.toMatch(/沈柏舟|印刷廠|undefined|審判長/); expect(toldM(s.f['m'] as Clues).length).toBe(4);
    }
    expect([...kinds].sort()).toEqual(['dismiss clear A', 'dismiss clear C', 'dismiss guilty A', 'dismiss guilty C', 'fix guilty A', 'fix guilty C', 'none guilty A', 'none guilty C', 'turn clear A', 'turn clear C', 'turn guilty A', 'turn guilty C'].filter((k) => kinds.has(k) || !/dismiss guilty/.test(k)));
  });
  it('每一格都走得到；直接從第二、三章開始也走得完', () => { for (const id of ['M2', 'M3']) { for (const n of BOOK.story(id).nodes) if (n.text) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); randomPlays(id, 400, [first(), first({}, 9)].map((s) => (id === 'M2' ? s : endOf(play('M2', {}, s)))), 17); } });
});
