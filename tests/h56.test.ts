// 被告線：不行國民參與審判，由三位法官審理（P16e，CASE C46）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, start } from '../src/engine/engine.ts';
import { apply, freshState, type State } from '../src/engine/state.ts';
import { appeal, epilogue } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Truth = State['truth']; type F = Record<string, unknown>; type Id = 'S4' | 'H5' | 'H6';
const from = (id: Id, truth: Truth, change: Record<string, F> = {}, coat = false) => { const s = freshState(truth); apply(BOOK.story(id).chapter.init, s, () => {}); for (const [k, v] of Object.entries(change)) s.f[k] = { ...(s.f[k] as F), ...v }; if (coat) s.ev['E4'] = { admitted: true, investigated: id === 'H6' }; else if (id !== 'S4') s.ev['E4'] = { admitted: false, investigated: false }; return s; };
const run = (id: Id, state: State, picks: Picks = {}, seed = 5) => { const steps = play(id, picks, structuredClone(state), seed); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const NEWS: Picks = { 'nine.010': 'apply', 'nine.012': 'news' }, DEATH = { s1: { door: 'push', book: 'burn', car: 'yes' }, s3: { mind: 'act' }, s5: { talk: 'mute', ruan: 'shout' } };
const LOST = { s3: { note: 'yes', last: 'admit' }, s5: { talk: 'mute' } };
const sorted = (steps: ReturnType<typeof play>) => { const d = steps.map((x) => x.game.state.view.date); expect(d).toEqual([...d].sort()); };
const results = (r: { s: State }) => epilogue(r.s).courts.map((c) => c.court);

describe('被告線：由誰來審', () => {
  it('沒有聲請也沒有認罪：照原來的走法', () => { const r = run('S4', from('S4', 'C')); expect(r.path).toContain('nine.015'); expect(r.path).not.toContain('nine.016'); expect(r.path).toContain('hall.010'); expect(r.s.route).toBe('citizen'); });
  it('理由具體，准不准每局不同；只說擔心，一定不准', () => {
    const yes = run('S4', from('S4', 'C'), NEWS), no = run('S4', from('S4', 'C'), NEWS, 0); expect(yes.path).toEqual(expect.arrayContaining(['nine.017', 'nine.022', 'nine.040', 'nine.050', 'gao.090', 'coat.130x', 'night.010x'])); expect(yes.s.route).toBe('ordinary'); expect(yes.path.some((x) => x.startsWith('hall.'))).toBe(false); sorted(yes.steps); expect(mine(yes.steps)).toEqual({ errors: [], flaws: 0 });
    expect(no.path).toEqual(expect.arrayContaining(['nine.024', 'nine.030', 'hall.010'])); expect(no.s.route).toBe('citizen');
    for (const seed of [0, 5, 10, 15]) { const r = run('S4', from('S4', 'C'), { 'nine.010': 'apply', 'nine.012': 'look' }, seed); expect(r.path).toEqual(expect.arrayContaining(['nine.018', 'nine.026'])); expect(r.s.route).toBe('citizen'); }
    let n = 0; for (let i = 0; i < 300; i++) if (run('S4', from('S4', 'B'), NEWS, i * 104729 + 1).s.route === 'ordinary') n++; expect(n).toBeGreaterThan(110); expect(n).toBeLessThan(190);
  });
  it('認罪以後，審判長先說明通常審判程序，再決定；收回認罪就不會問', () => {
    const g = { 'first.050': 'admit' }, yes = run('S4', from('S4', 'A'), g), no = run('S4', from('S4', 'A'), g, 0); expect(yes.path).toEqual(expect.arrayContaining(['nine.019', 'nine.020', 'nine.045', 'gao.095', 'pre.020x', 'fear.030', 'night.020'])); expect(yes.path).not.toContain('nine.030'); sorted(yes.steps); expect(no.path).toEqual(expect.arrayContaining(['nine.019', 'nine.028', 'pre.020', 'hall.010']));
    expect(run('S4', from('S4', 'C'), { 'first.060': 'admit', 'file.040': 'yes' }).path).not.toContain('nine.016');
  });
  it('獲准以後，沒有國民法官的話和條號', () => {
    const r = run('S4', from('S4', 'C'), NEWS), at = r.path.indexOf('gao.095') < 0 ? r.path.indexOf('pre.010x') : 0, rest = r.steps.slice(r.steps.findIndex((x) => x.node?.id === 'S4.pre.010x')); expect(at).toBeGreaterThan(0);
    for (const x of rest) { const n = x.node; if (!n) continue; const t = [n.text, ...(n.choices ?? []).flatMap((c) => [c.text, c.why])].join(''); expect(t, n.id).not.toMatch(/國民法官|九個/); expect([...(n.law ?? []), ...(n.choices ?? []).flatMap((c) => c.law)].filter((y) => /^國法§/.test(y)), n.id).toEqual([]); }
    expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('H5'); expect(chapterAfter(BOOK, run('S4', from('S4', 'C')).steps.at(-1)!.game)?.chapter.id).toBe('S5');
  });
});

describe('被告線：三位法官審理', () => {
  it('第五、六章沒有國民法官的話、位子和條號；太太坐在旁聽席', () => {
    for (const id of ['H5', 'H6']) for (const n of BOOK.story(id).nodes) { const t = [n.text, ...(n.choices ?? []).flatMap((c) => [c.text, c.why])].join(''); expect(t, n.id).not.toMatch(/國民法官|九個人|各位|\d 號|八個月|[^十]三天/); expect([...(n.law ?? []), ...(n.choices ?? []).flatMap((c) => c.law)].filter((x) => /^國法/.test(x)), n.id).toEqual([]); expect(`${n.scene} ${n.cam} ${n.who}`, n.id).not.toMatch(/Citizen|nine|citizen|chief|\bc[A-Z]/); }
    const r = run('H5', from('H5', 'C')); expect(r.steps.find((x) => x.node?.id === 'H5.ev.150')!.game.state.view.seats['wife']).toBe('guest7'); expect(r.steps.find((x) => x.node?.id === 'H5.ev.150')!.game.state.view.posture['citizen_2']).toBeUndefined();
    expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('H6');
  });
  it('先問證人，再調查物證、鑑定人和被告；日期不會倒退', () => {
    for (const deck of [{}, { ruan: true, lane: true }, { book: true, gao: true }, { cai: true, coat: true }] as Record<string, true>[]) { const s = from('H5', 'B', {}, true); s.f['deck'] = deck; const r = run('H5', s), at = (x: string) => r.path.indexOf(x); expect(at('cai.010')).toBeLessThan(at('gao.010')); expect(at('gao.010')).toBeLessThan(at('night2.010')); expect(at('night2.010')).toBeLessThan(at('ev.010')); expect(at('ev.150')).toBeLessThan(at('fang.010')); sorted(r.steps); sorted(run('H6', r.s).steps); }
  });
  it('沒有認罪、證據不夠：無罪，第二審維持', () => { const r = run('H6', from('H6', 'C')); expect(r.s.verdict!.luo).toBe('none'); expect(r.path).toEqual(expect.arrayContaining(['wait.010', 'wait.040', 'free.040', 'free.060'])); expect(epilogue(r.s).courts[0]!.date).toBe('2027-06-04'); expect(results(r)).toHaveLength(2); sorted(r.steps); });
  it('外套排除卻判有罪：第二審改判無罪，後面回家；不上訴就確定', () => {
    const f = from('H6', 'C', LOST), r = run('H6', f, { 'up.010': 'yes' }); expect(r.s.verdict!.luo).toBe('murder'); expect(appeal(r.s)).toMatchObject({ how: 'quash', ground: 'thin' }); expect(r.path).toEqual(expect.arrayContaining(['turn2.010', 'turn2.030', 'free.050', 'free.060x', 'end.030'])); expect(r.path.some((x) => /^(up\.030|move|meet|retry|years|free\.0[1-4])/.test(x))).toBe(false); sorted(r.steps); expect(epilogue(r.s).courts.at(-1)!.result).toContain('無罪確定');
    const stop = run('H6', f, { 'up.010': 'no' }); expect(stop.path).toEqual(expect.arrayContaining(['up.040', 'meet.010', 'end.010'])); expect(results(stop)).toHaveLength(1);
    const tell = run('H6', from('H6', 'A', LOST), { 'turn.020': 'hold', 'up.010': 'yes', 'free.080': 'tell' }); expect(tell.path).toContain('free.100x'); expect(epilogue(tell.s).courts.at(-1)!.date).toBe('2028-05-29');
  });
  it('認罪的人：外套排除也不會改判無罪', () => { const r = run('H6', from('H6', 'B', { s5: { guilty: true, plea: 'admit' } }), { 'up.010': 'yes' }); expect(r.s.sentence).toMatchObject({ total: 24 }); expect(appeal(r.s).how).toBe('dismiss'); expect(r.path).toEqual(expect.arrayContaining(['up.030', 'move.010', 'end.010'])); });
  it('差一票的無罪：每局不同，可能改判有罪，回到監獄', () => {
    const f = from('H6', 'C', { s5: { coat: 'held', talk: 'all', why: 'fear' } }, true), r = run('H6', f); expect(r.s.verdict!.luo).toBe('none'); expect(appeal(r.s)).toMatchObject({ how: 'quash', ground: 'rethink', total: 24 }); expect(r.path).toEqual(expect.arrayContaining(['free.030', 'turn2.040', 'turn2.080', 'meet.090', 'years.010x', 'end.010'])); expect(r.path).not.toContain('free.040'); sorted(r.steps); expect(epilogue(r.s).courts.map((c) => c.court)).toContain('第三審　最高法院');
    const same = run('H6', f, {}, 0); expect(same.path).toContain('free.040'); expect(appeal(same.s).how).toBe('dismiss');
  });
  it('死刑要三個人都同意，一路走到執行', () => { const r = run('H6', from('H6', 'C', DEATH, true), { 'last.030': 'mute' }); expect(r.s.sentence!.total).toBe('death'); expect(r.path).toEqual(expect.arrayContaining(['dead.030', 'cham.110', 'end.020'])); sorted(r.steps); });
  it('直接從章節開始走得到；隨機玩都走得完', () => {
    expect(start(BOOK, 'S5', { random: () => 0 }).game.state.route).toBe('citizen'); expect(start(BOOK, 'H5', { random: () => 0 }).game.state.route).toBe('ordinary');
    const deck = (s: State, d: Record<string, true>) => { s.f['deck'] = d; return s; };
    randomPlays('S4', 300, [from('S4', 'A'), from('S4', 'C'), from('S4', 'B', { s1: { car: 'yes' }, s3: { last: 'admit' } })], 61);
    randomPlays('H5', 400, [from('H5', 'A', { s4: { guilty: true, plea: 'admit' } }, true), deck(from('H5', 'B', { s3: { note: 'yes' } }), { ruan: true, lane: true }), deck(from('H5', 'C', {}, true), { coat: true, gao: true }), deck(from('H5', 'C'), { cai: true, book: true })], 62);
    randomPlays('H6', 700, [from('H6', 'A', DEATH, true), from('H6', 'B', { s5: { guilty: true, plea: 'admit' } }), from('H6', 'C', { s5: { coat: 'held' } }, true), from('H6', 'A', LOST), from('H6', 'C', { s5: { guilty: true, plea: 'admit', how: 'made' } })], 63);
  });
});
