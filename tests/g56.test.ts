// 檢察官線：不行國民參與審判，由三位法官審理（P16d，CASE C45）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, start } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';
import { appeal, epilogue } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Card = Record<string, true>;
const three = endOf(play('A3', {}, endOf(play('A2', {}, endOf(play('A1'))))));
/** 第四章的亂數：0 沒有聲請，5 准許，10 駁回 */
const four = (picks: Picks, seed: number, carry = three) => play('A4', picks, structuredClone(carry), seed);
const path = (steps: ReturnType<typeof play>) => via(steps).map((x) => x.slice(3));
const granted = (more: Picks = {}) => endOf(four(more, 5));
const five = (picks: Picks = {}, carry = granted(), deck?: Card) => { const c = structuredClone(carry); if (deck) c.f['deck'] = deck; const steps = play('G5', picks, c); steps.forEach(clean); return { steps, s: endOf(steps), path: path(steps) }; };
const six = (picks: Picks = {}, carry: State = five().s) => { const steps = play('G6', picks, structuredClone(carry)); steps.forEach(clean); return { steps, s: endOf(steps), path: path(steps) }; };
/** 證據分數照這樣改，用來走到差一票的地方 */
const card = (s: State, c: object, ev: object = {}) => { const x = structuredClone(s); x.f['card'] = c; Object.assign(x.ev['E4']!, ev); return x; };
const sorted = (steps: ReturnType<typeof play>) => { const d = steps.map((x) => x.game.state.view.date); expect(d).toEqual([...d].sort()); };

describe('檢察官線：三位法官審理', () => {
  it('辯護人有沒有聲請、准不准，每一局不同', () => {
    const none = four({}, 0), yes = four({}, 5), no = four({}, 10);
    expect(path(none)).not.toContain('nine.010'); expect(endOf(none).route).toBe('citizen'); expect(path(no)).toEqual(expect.arrayContaining(['nine.040', 'hall.320'])); expect(endOf(no).route).toBe('citizen');
    expect(endOf(yes).route).toBe('ordinary'); expect(path(yes)).toContain('last.020'); expect(path(yes)).not.toContain('hall.010'); expect(path(yes)).toContain('court.420x'); sorted(yes);
    const seen = { none: 0, yes: 0, no: 0 }; for (let i = 0; i < 400; i++) seen[(endOf(four({}, Math.floor(i * 104729) + 1)).f['a4'] as { move: 'none' | 'yes' | 'no' }).move]++;
    expect(seen.none).toBeGreaterThan(60); expect(seen.no).toBeGreaterThan(60); expect(seen.yes).toBeGreaterThan(140);
    const words = yes.map((x) => x.node?.text ?? '').slice(path(yes).indexOf('court.010x')).join(''); expect(words).not.toMatch(/國民法官|九個/); expect(mine(yes).errors).toEqual([]);
  });
  it('抗告、不抗告都走得到；卷證都會送去法院', () => {
    for (const [up, seventy] of [['appeal', true], ['accept', false], ['delay', true]] as const) { const p = path(four({ 'nine.060': up }, 5)); expect(p.includes('nine.070'), up).toBe(seventy); expect(p).toContain('nine.080'); }
    expect(path(four({ 'nine.080': 'pick', 'nine.020': 'blame' }, 5))).toEqual(expect.arrayContaining(['nine.030', 'nine.090']));
  });
  it('四、五、六章接得起來；沒有國民法官，也沒有國民法官法專用的條號', () => {
    expect(chapterAfter(BOOK, four({}, 5).at(-1)!.game)?.chapter.id).toBe('G5'); expect(chapterAfter(BOOK, four({}, 0).at(-1)!.game)?.chapter.id).toBe('A5');
    expect(chapterAfter(BOOK, five().steps.at(-1)!.game)?.chapter.id).toBe('G6'); expect(chapterAfter(BOOK, six().steps.at(-1)!.game)).toBeUndefined();
    for (const id of ['G5', 'G6']) for (const n of BOOK.story(id).nodes) { const t = [n.text, ...(n.choices ?? []).flatMap((c) => [c.text, c.why])].join(''); expect(t, n.id).not.toMatch(/國民法官|九個人|各位|\d 號[^，]*寫/); expect([...(n.law ?? []), ...(n.choices ?? []).flatMap((c) => c.law)].filter((x) => /^(國法§|選任)/.test(x)), n.id).toEqual([]); expect(`${n.scene} ${n.cam} ${n.who}`, n.id).not.toMatch(/Citizen|nine|citizen|chief|c[A-Z]/); }
    const { s, steps } = five(); expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); for (const [id, e] of Object.entries(s.ev)) expect([id, e.investigated === true]).toEqual([id, e.admitted === true]);
    expect(steps.every((x) => Object.keys(x.game.state.view.seats).every((who) => !/^(citizen|reserve|candidate)_/.test(who)))).toBe(true);
  });
  it('先問證人，再調查物證、鑑定人和被告；日期不會倒退', () => {
    for (const deck of [{}, { ruan: true, lane: true }, { book: true, gao: true }, { cai: true, coat: true }] as Card[]) { const { path: p, steps } = five({}, granted(), deck), at = (x: string) => p.indexOf(x); expect(at('cai.010')).toBeLessThan(at('gao.010')); expect(at('gao.010')).toBeLessThan(at('ev.010')); expect(at('ev.240')).toBeLessThan(at('fang.010')); sorted(steps); sorted(six({}, endOf(steps)).steps); }
  });
  it('兩票就決定；死刑要三個人都同意', () => {
    const base = five().s, full: Picks = { 'argue.020': 'guilty', 'argue.160': 'face' }, seven = six({ ...full, 'pen.020': 'life' }, base);
    expect(seven.s.score.guilt).toBe(7); expect(seven.s.sentence).toMatchObject({ total: 'life' }); expect(epilogue(seven.s).courts[0]!.date).toBe('2027-06-04');
    const six6 = six({ ...full, 'pen.020': 'years' }, card(base, { lane: 'heard' })); expect(six6.s.verdict!.luo).toBe('murder'); expect(six6.s.sentence).toMatchObject({ luo: 15, he: 15, total: 24 });
    const death = six({ ...full, 'pen.020': 'death', 'pen.030': 'full' }, base); expect(death.s.sentence!.total).toBe('death'); expect(death.path).toContain('exec.010');
    expect(six({ ...full, 'pen.020': 'death', 'pen.030': 'short' }, base).s.sentence!.total).toBe('life'); expect(six({ ...full, 'pen.020': 'death', 'pen.030': 'full' }, card(base, { lane: 'heard' })).s.sentence!.total).toBe('life');
  });
  it('差一票的無罪：上訴理由具體，第二審改判有罪；不具體就維持無罪', () => {
    const five5 = card(five().s, { lane: 'heard', cai: 'blur' }), full: Picks = { 'argue.020': 'guilty', 'argue.160': 'face', 'up.040': 'appeal' };
    const won = six({ ...full, 'up.100': 'rule' }, five5); expect(won.s.verdict!.luo).toBe('none'); expect(appeal(won.s)).toMatchObject({ how: 'quash', ground: 'rethink', total: 24 }); expect(won.path).toEqual(expect.arrayContaining(['turn.050', 'high.060', 'jail.020', 'jail.100'])); expect(won.path).not.toContain('free.020'); expect(epilogue(won.s).courts.at(-1)!.result).toContain('有罪確定'); sorted(won.steps);
    const lost = six({ ...full, 'up.100': 'again' }, five5); expect(lost.path).toContain('high.050'); expect(lost.path).toContain('free.020'); expect(lost.path).not.toContain('turn.040');
  });
  it('外套排除：分數一定不夠，三位法官不會判有罪', () => {
    const claim = endOf(four({ 'court.220': 'claim' }, 5, endOf(play('A3', { 'gao.010': 'skip' }, endOf(play('A2', {}, endOf(play('A1', { 'apply.130': 'none' }))))))));
    const r = six({ 'argue.020': 'guilty', 'argue.160': 'face', 'up.040': 'appeal', 'up.100': 'rule' }, five({}, claim).s); expect(r.s.score.guilt).toBeLessThan(6); expect(r.s.verdict!.luo).toBe('none'); expect(appeal(r.s).how).toBe('dismiss');
  });
  it('國民法官那條路不受影響；隨機玩都走得完', () => {
    expect(start(BOOK, 'A5', { random: () => 0 }).game.state.route).toBe('citizen'); expect(start(BOOK, 'G5', { random: () => 0 }).game.state.route).toBe('ordinary');
    const deck = (d: Card, s = granted()) => { s.f['deck'] = d; return s; }, claim = endOf(four({ 'court.220': 'claim' }, 5, endOf(play('A3', { 'gao.010': 'skip' }, endOf(play('A2', {}, endOf(play('A1', { 'apply.130': 'none' }))))))));
    randomPlays('G5', 400, [granted(), claim, deck({ ruan: true, coat: true }), deck({ gao: true, cai: true }), deck({ book: true, lane: true })], 51); randomPlays('G6', 500, [five().s, five({}, claim).s, card(five().s, { lane: 'heard', cai: 'blur' }), five({}, granted(), { coat: true, gao: true }).s], 52);
  });
});
