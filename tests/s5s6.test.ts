// 被告線第五、六章（CASE C33、C34）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, visibleDocs, walkTo } from '../src/engine/engine.ts';
import { apply, freshState, type State } from '../src/engine/state.ts';
import { badS, epilogue } from '../src/rules/verdict.ts';
import { noises, SHOTS } from '../src/ui/sound-cues.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Truth = State['truth']; type F = Record<string, unknown>;
const from = (id: 'S5' | 'S6', truth: Truth, change: Record<string, F> = {}, coat = false) => { const s = freshState(truth); apply(BOOK.story(id).chapter.init, s, () => {}); for (const [k, v] of Object.entries(change)) s.f[k] = { ...(s.f[k] as F), ...v }; if (coat) s.ev['E4'] = { admitted: true, investigated: id === 'S6' }; return s; };
const run = (id: 'S5' | 'S6', state: State, picks: Picks = {}) => { const steps = play(id, picks, structuredClone(state)); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
/** 從第一章一路接到第六章 */
const all = (truth: Truth, picks: Record<string, Picks> = {}) => { let s: State = freshState(truth); let last!: ReturnType<typeof play>; for (const id of ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']) { last = play(id, picks[id], s); last.forEach(clean); s = endOf(last); } return { s, path: via(last).map((x) => x.slice(3)), steps: last }; };
const total = (r: { s: State }) => r.s.sentence?.total;
const DEATH = { s1: { door: 'push', book: 'burn', car: 'yes' }, s3: { mind: 'act' }, s5: { talk: 'mute', ruan: 'shout' } };

describe('被告線第五章', () => {
  it('沒有做、妥當的選項：沒有瑕疵；外套排除了，3 號會問起', () => {
    const r = run('S5', from('S5', 'C')); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.path).toContain('cai.070'); expect(r.path).not.toContain('coat.010'); expect(r.s.f['s5']).toMatchObject({ guilty: false }); expect(r.s.ev['E3']!.investigated).toBe(true); expect(r.s.ev['E4']!.investigated).toBeFalsy();
  });
  it('外套能用才會拿出來；前面做的事會在法庭上回來', () => {
    const p = run('S5', from('S5', 'A', { s1: { mouth: 'gripe', book: 'burn' }, s3: { note: 'yes', mind: 'act', last: 'admit' }, s4: { book: undefined } }, true), { 'open.070': 'deny', 'coat.040': 'held' }).path;
    expect(p).toEqual(expect.arrayContaining(['coat.010', 'coat.060', 'ev.120', 'ruan.040', 'cai.030', 'qiu.020', 'tell.060'])); expect(p).not.toContain('cai.070');
  });
  it('認罪以後怎麼說經過：三種真相不一樣；沒有做的人說不出細節', () => {
    const how = (t: Truth, picks: Picks = {}) => run('S5', from('S5', t, { s4: { guilty: true, plea: 'admit' } }), { [t === 'C' ? 'open.080' : 'open.060']: 'admit', ...picks });
    expect(how('A').path).toEqual(expect.arrayContaining(['how.020', 'how.080'])); expect(how('A', { 'how.020': 'sudden' }).path).toContain('how.050'); expect(how('B').path).toContain('how.030'); const c = how('C'); expect(c.path).toEqual(expect.arrayContaining(['how.040', 'how.060', 'how.070'])); expect((c.s.f['s5'] as F)['how']).toBe('made'); expect((how('B').s.f['s5'] as F)['how']).toBe('sudden');
  });
  it('接第六章；隨機玩 500 次', () => {
    expect(chapterAfter(BOOK, run('S5', from('S5', 'C')).steps.at(-1)!.game)?.chapter.id).toBe('S6');
    randomPlays('S5', 500, [from('S5', 'A', { s4: { guilty: true, plea: 'admit' } }, true), from('S5', 'B', { s3: { note: 'yes', last: 'admit' } }), from('S5', 'C', { s4: { guilty: true, plea: 'admit' } }), from('S5', 'C', {}, true)], 20270505);
  });
});

describe('被告線第六章', () => {
  it('六章接起來：沒有做、全對，判無罪，第二審維持以後確定', () => {
    const r = all('C'); expect(r.s.verdict).toEqual({ luo: 'none', he: 'none' }); expect(r.path).toEqual(expect.arrayContaining(['free.010', 'free.040', 'free.105', 'end.030'])); expect(r.path.some((x) => /^(up|dead|day|cham|meet)\./.test(x))).toBe(false);
    expect(epilogue(r.s).courts.map((c) => c.result)).toEqual(['沈柏舟無罪。', '上訴駁回，維持第一審的判決。']); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 });
  });
  it('有做但是證據不夠也會無罪；事後自己承認，檢察官可以聲請再審', () => {
    const r = run('S6', from('S6', 'A'), { 'turn.020': 'hold', 'last.030': 'save', 'free.080': 'tell' }); expect(r.s.verdict!.luo).toBe('none'); expect(r.path).toEqual(expect.arrayContaining(['turn.070', 'say.050', 'free.100', 'free.103'])); expect(epilogue(r.s).courts.at(-1)!.law).toEqual(['刑訴§422②']);
  });
  it('認罪一定有罪；還錢、交帳冊，檢察官求處有期徒刑', () => {
    const r = run('S6', from('S6', 'B', { s5: { guilty: true, plea: 'admit' } })); expect(r.s.verdict!.luo).toBe('murder'); expect(total(r)).toBe(24); expect(r.path).toEqual(expect.arrayContaining(['pen.030', 'last.020', 'meet.050', 'years.010', 'end.010']));
    const hard = run('S6', from('S6', 'B', { s5: { guilty: true, plea: 'admit' }, s4: { pay: 'no', book: 'keep' } })); expect(total(hard)).toBe('life'); expect(hard.path).toContain('years.020');
    const late = run('S6', from('S6', 'A'), { 'turn.020': 'tell' }); expect(late.path).toEqual(expect.arrayContaining(['argue.050', 'argue.080'])); expect(late.s.verdict!.luo).toBe('murder');
  });
  it('沒有做卻認了：最後還可以收回；不收回就判有罪', () => {
    const f = from('S6', 'C', { s5: { guilty: true, plea: 'admit', how: 'made' } }); expect(run('S6', f).s.verdict!.luo).toBe('none'); const r = run('S6', f, { 'turn.030': 'hold' }); expect(r.s.verdict!.luo).toBe('murder'); expect(r.path).toEqual(expect.arrayContaining(['meet.070', 'retry.030', 'retry.050'])); expect(epilogue(r.s).courts.at(-1)!.court).toBe('聲請再審');
  });
  it('妨害追查四件以上、外套能用、又不認罪：判死刑，一路走到執行', () => {
    const f = from('S6', 'C', DEATH, true); expect(badS(f)).toBe(4); const r = run('S6', f, { 'last.030': 'mute' }); expect(total(r)).toBe('death');
    expect(r.path).toEqual(expect.arrayContaining(['pen.010', 'say.040', 'dead.020', 'dead.030', 'meet.090', 'day.020', 'room.050', 'cham.055', 'cham.070', 'cham.110', 'cham.130', 'after.010', 'after.070', 'end.020'])); expect(r.path).not.toContain('up.010'); expect(r.path).not.toContain('free.010');
    expect(epilogue(r.s).courts.map((c) => c.court)).toEqual(['第一審　澄安地方法院', '第二審　高等法院', '第三審　最高法院', '執行']);
    const skip = run('S6', f, { 'last.030': 'mute', 'room.110': 'skip', 'room.050': 'none' }); expect(skip.path.some((x) => x.startsWith('cham.'))).toBe(false); expect(skip.path).toContain('after.025');
    expect(total(run('S6', from('S6', 'A', DEATH, true), { 'turn.020': 'tell' }))).not.toBe('death');
  });
  it('槍聲和「一聲槍響。」同一格；刑場的遺體是他本人', () => {
    const r = run('S6', from('S6', 'B', DEATH, true), { 'turn.020': 'hold', 'last.030': 'mute' }), step = r.steps.find((x) => x.game.node === 'S6.cham.110')!; expect(SHOTS).toContain('S6.cham.110'); expect(step.node!.text).toBe('一聲槍響。'); expect(noises(step.game.state.view, step).map((x) => x.id)).toContain('shot');
  });
  it('作者工具跳得到執行那天和刑場；照實回答的人不會走到死刑', () => {
    for (const id of ['S6.day.010', 'S6.cham.010']) expect(walkTo(BOOK, id)?.entered).toContain(id);
    expect(total(run('S6', from('S6', 'A', { ...DEATH, s5: { talk: 'all', ruan: 'hear' } }, true), { 'turn.020': 'hold', 'last.030': 'mute' }))).toBe('life');
  });
  it('案卷從第一章留到最後；沒有第七章；隨機玩 800 次都走得完', () => {
    const r = run('S6', from('S6', 'B')); const g = r.steps.at(-1)!.game; expect(docBody(visibleDocs(BOOK.story('S6'), g.state).find((x) => x.id === 's1.mind')!, g.state).join('')).toContain('是你做的'); expect(chapterAfter(BOOK, g)).toBeUndefined();
    randomPlays('S6', 800, [from('S6', 'A', DEATH, true), from('S6', 'B', { s5: { guilty: true, plea: 'admit' } }), from('S6', 'C', DEATH, true), from('S6', 'C', { s5: { guilty: true, plea: 'admit', how: 'made' } }), from('S6', 'A', { s3: { last: 'admit', note: 'yes' } })], 20270606);
  });
});
