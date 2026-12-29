// 辯護人線：不行國民參與審判，由三位法官審理（P16c，CASE C44）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, start } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';
import { appeal, epilogue } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Card = Record<string, true>;
const three = endOf(play('D3', {}, endOf(play('D2', {}, endOf(play('D1'))))));
const APPLY: Picks = { 'nine.010': 'apply', 'nine.020': 'news', 'nine.100': 'full' };
/** 第四章的亂數：每一章開始時重抽，5 會准，0 不准 */
const four = (picks: Picks, seed: number) => play('D4', picks, structuredClone(three), seed);
const path = (steps: ReturnType<typeof play>) => via(steps).map((x) => x.slice(3));
const granted = (more: Picks = {}) => endOf(four({ ...APPLY, ...more }, 5));
const five = (picks: Picks = {}, carry = granted(), deck?: Card) => { const c = structuredClone(carry); if (deck) c.f['deck'] = deck; const steps = play('F5', picks, c); steps.forEach(clean); return { steps, s: endOf(steps), path: path(steps) }; };
const six = (picks: Picks = {}, carry: State = five().s) => { const steps = play('F6', picks, structuredClone(carry)); steps.forEach(clean); return { steps, s: endOf(steps), path: path(steps) }; };
const COAT: Picks = { 'pre.110': 'rule' }, LOST: Picks = { 'argue.040': 'sure', 'gao.010': 'blame' };

describe('辯護人線：三位法官審理', () => {
  it('理由具體，每一局不同；不具體一定不准', () => {
    const yes = four(APPLY, 5), no = four(APPLY, 0); expect(endOf(yes).route).toBe('ordinary'); expect(path(yes)).toContain('last.020'); expect(path(yes)).not.toContain('hall.010'); expect(path(yes)).not.toContain('show.010');
    expect(endOf(no).route).toBe('citizen'); expect(path(no)).toContain('hall.320'); for (const picks of [{ ...APPLY, 'nine.100': 'loud' }, { 'nine.010': 'apply', 'nine.020': 'dumb' }] as Picks[]) expect(endOf(four(picks, 5)).route).toBe('citizen');
    let n = 0; for (let i = 0; i < 400; i++) if (endOf(four(APPLY, Math.floor(i * 104729))).route === 'ordinary') n++; expect(n).toBeGreaterThan(140); expect(n).toBeLessThan(260);
    const words = yes.map((x) => x.node?.text ?? '').slice(path(yes).indexOf('nine.150')).join(''); expect(words.replace('不用選任國民法官，明天就開庭', '')).not.toMatch(/國民法官|九個人/); expect(mine(yes)).toEqual({ errors: [], flaws: 0 });
  });
  it('國民法官那條路：不管選了哪些證據，都會遇到「要不要先讓檢察官知道」（P16c 修正）', () => {
    for (const pick of ['fine', 'thin', 'mud']) { for (const court of ['mine', 'stay']) expect(path(four({ 'nine.010': court, 'pick.010': pick }, 0)), pick).toContain('show.010');
      const p = path(four({ ...APPLY, 'pick.010x': pick }, 5)); expect(p, pick).not.toContain('show.010'); expect(p, pick).toContain('pre.010x'); }
  });
  it('四、五、六章接得起來；整條路都沒有國民法官，也沒有國民法官法專用的條號', () => {
    expect(chapterAfter(BOOK, four(APPLY, 5).at(-1)!.game)?.chapter.id).toBe('F5'); expect(chapterAfter(BOOK, four(APPLY, 0).at(-1)!.game)?.chapter.id).toBe('D5');
    expect(chapterAfter(BOOK, five().steps.at(-1)!.game)?.chapter.id).toBe('F6'); expect(chapterAfter(BOOK, six().steps.at(-1)!.game)).toBeUndefined();
    for (const id of ['F5', 'F6']) for (const n of BOOK.story(id).nodes) { const t = [n.text, ...(n.choices ?? []).flatMap((c) => [c.text, c.why])].join(''); expect(t, n.id).not.toMatch(/國民法官|九個人|各位|\d 號/); expect([...(n.law ?? []), ...(n.choices ?? []).flatMap((c) => c.law)].filter((x) => /^國法§/.test(x)), n.id).toEqual([]); expect(`${n.scene} ${n.cam} ${n.who}`, n.id).not.toMatch(/Citizen|nine|citizen|chief|c[A-Z]/); }
    const { s, steps } = five(); expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); for (const [id, e] of Object.entries(s.ev)) expect([id, e.investigated === true]).toEqual([id, e.admitted === true]);
    expect(steps.every((x) => Object.keys(x.game.state.view.seats).every((who) => !/^(citizen|reserve|candidate)_/.test(who)))).toBe(true);
  });
  it('先問證人（五月十一日），再調查物證、鑑定人和被告（五月二十日）；日期不會倒退', () => {
    for (const deck of [{}, { ruan: true, lane: true }, { book: true, gao: true }] as Card[]) { const { path: p, steps } = five({}, granted(), deck), at = (x: string) => p.indexOf(x); expect(at('cai.010')).toBeLessThan(at('gao.010')); expect(at('gao.010')).toBeLessThan(at('talk.010')); expect(at('talk.010')).toBeLessThan(at('ev.010')); expect(at('ev.160')).toBeLessThan(at('fang.010')); const d = steps.map((x) => x.game.state.view.date); expect(d).toEqual([...d].sort()); }
  });
  it('兩票就決定：六分有罪、五分無罪；六月四日宣判', () => {
    const coat = five({}, granted(COAT)).s, best = six({}, coat); expect(best.s.score.guilt).toBe(7); expect(best.s.verdict!.luo).toBe('none'); expect(epilogue(best.s).courts[0]!.date).toBe('2027-06-04');
    const one = six({ 'gao.010': 'skip' }, coat); expect(one.s.verdict!.luo).toBe('murder'); expect(one.s.sentence).toEqual({ luo: 15, he: 15, total: 24 }); expect(six({ 'gao.010': 'skip', 'pen.020': 'none' }, coat).s.sentence!.total).toBe('life');
    expect(epilogue(one.s).courts).toHaveLength(4); expect(one.path).toContain('new.020');
  });
  it('外套排除卻判有罪：第二審重新評價證據，改判無罪；後面不會再說他在監獄', () => {
    const r = six(LOST); expect(r.s.verdict!.luo).toBe('murder'); expect(appeal(r.s)).toMatchObject({ how: 'quash', ground: 'thin' }); expect(r.path).toEqual(expect.arrayContaining(['turn.030', 'free.020', 'faith.050', 'end.020']));
    for (const x of ['high.060', 'new.010', 'faith.015', 'free.010', 'end.010']) expect(r.path).not.toContain(x); expect(epilogue(r.s).courts.map((c) => c.result).at(-1)).toContain('無罪確定');
    const d = r.steps.map((x) => x.game.state.view.date); expect(d).toEqual([...d].sort());
  });
  it('國民法官那條路不受影響；隨機玩都走得完', () => {
    expect(start(BOOK, 'D5', { random: () => 0 }).game.state.route).toBe('citizen'); expect(start(BOOK, 'F5', { random: () => 0 }).game.state.route).toBe('ordinary');
    const deck = (d: Card, s = granted()) => { s.f['deck'] = d; return s; };
    randomPlays('F5', 400, [granted(), granted(COAT), deck({ ruan: true, coat: true }, granted(COAT)), deck({ gao: true, cai: true }), deck({ book: true, lane: true })], 41); randomPlays('F6', 500, [five().s, five({}, granted(COAT)).s, five({}, granted(COAT), { coat: true, gao: true }).s], 42);
  });
});
