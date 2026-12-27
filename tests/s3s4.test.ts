// 被告線第三、四章（CASE C31、C32）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, visibleDocs } from '../src/engine/engine.ts';
import { freshState, type State } from '../src/engine/state.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Truth = State['truth']; type F = Record<string, string | boolean>;
const S1: F = { mouth: 'fine', debt: 'own', fight: 'plan', wife: 'true', book: 'keep', law: 'look', door: 'read', ask: 'why', car: 'no', kin: 'tell' }, S2: F = { counsel: 'ask', wait: 'point', coat: 'mute', paper: 'ask', say: 'truth', more: 'own', talk: 'mute', sleep: 'rest', hold: 'mute', dizzy: 'say', bruise: 'mute', night: 'day', word: 'true', ticket: 'face', last: 'stay', appeal: 'yes', kin: 'tell', health: 'open', ruled: true }, S3: F = { mate: 'short', letter: 'none', pill: 'ask', note: 'no', psych: 'yes', mind: 'plain', plead: 'change', news: 'write', wife: 'mute', call: 'plain', last: 'mute', why: 'fear', read: 'all' };
const from = (truth: Truth, s1: F = {}, s2: F = {}, s3?: F) => { const s = freshState(truth); s.f['s1'] = { ...S1, ...s1 }; s.f['s2'] = { ...S2, ...s2 }; if (s3) s.f['s3'] = { ...S3, ...s3 }; return s; };
const run = (id: 'S3' | 'S4', state: State, picks: Picks = {}) => { const steps = play(id, picks, state); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), state: endOf(steps) }; };
const page = (id: string, r: ReturnType<typeof run>, doc: string) => { const g = r.steps.at(-1)!.game; return docBody(visibleDocs(BOOK.story(id), g.state).find((x) => x.id === doc)!, g.state).join(''); };

describe('被告線第三章', () => {
  it('有做、沒做看到的不一樣；妥當的選項沒有瑕疵', () => {
    for (const t of ['A', 'B', 'C'] as const) { const { steps, path } = run('S3', from(t)); expect(mine(steps).errors).toEqual([]); for (const [g, o] of [['wife.090', 'wife.100'], ['inq.040', 'inq.050'], ['inq.120', 'inq.110']] as const) { expect(path.includes(g)).toBe(t !== 'C'); expect(path.includes(o)).toBe(t === 'C'); } expect(path.filter((x) => ['mind.050', 'mind.060', 'mind.070'].includes(x))).toEqual([{ A: 'mind.050', B: 'mind.060', C: 'mind.070' }[t]]); }
    expect(mine(run('S3', from('C')).steps)).toEqual({ errors: [], flaws: 0 });
  });
  it('第二章沒有說清楚，才會再問一次；說了以後律師不會幫他否認', () => {
    expect(run('S3', from('A')).path).not.toContain('visit.070'); const r = run('S3', from('A', {}, { say: 'part' }), { 'visit.070': 'truth', 'inq.040': 'deny' }); expect(r.path).toEqual(expect.arrayContaining(['visit.090', 'last.030', 'inq.070']));
    expect(run('S3', from('A', {}, { say: 'part' }), { 'visit.070': 'half' }).path).not.toContain('last.030'); expect(run('S3', from('C', {}, { say: 'none' }), { 'visit.080': 'truth' }).path).toContain('visit.095');
  });
  it('帶紙條是違法，延長羈押時會被提出來；否認殺人不算錯', () => {
    const r = run('S3', from('B'), { 'note.020': 'yes', 'inq.040': 'deny' }); expect(mine(r.steps).errors).toEqual(['ERR_SMUGGLE']); expect(r.path).toEqual(expect.arrayContaining(['note.040', 'psych.020', 'more.020'])); expect(mine(r.steps).flaws).toBe(0);
  });
  it('前兩章的案卷還在；接第四章；隨機玩 500 次', () => {
    const r = run('S3', from('B')); expect(page('S3', r, 's1.mind')).toContain('是你做的'); expect(page('S3', r, 's2.order')).toContain('羈押'); expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('S4');
    randomPlays('S3', 500, [from('A', {}, { say: 'part', word: 'allnight', kin: 'dont' }), from('B', {}, { say: 'none', appeal: 'no' }), from('C'), from('C', {}, { say: 'part' })], 20270303);
  });
});
describe('被告線第四章', () => {
  it('妥當的選項：沒有瑕疵；外套不能用，警詢筆錄不能用', () => {
    const { steps, state } = run('S4', from('C', {}, {}, {})); expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect([state.ev.E4?.admitted, state.ev.E5?.admitted, state.ev.E3?.admitted, state.route]).toEqual([false, false, true, 'citizen']); expect(state.f['s4']).toMatchObject({ guilty: false });
  });
  it('外套能不能用，看第一章有沒有說不同意、有沒有亂指控警察', () => {
    const e4 = (car: string, coat = 'law') => run('S4', from('B', { car }, {}, {}), { 'coat.030': coat }).state.ev.E4?.admitted; expect([e4('no'), e4('yes'), e4('hide'), e4('no', 'plant')]).toEqual([false, true, true, true]);
  });
  it('認罪：有做的維持；沒有做的可以收回', () => {
    const a = run('S4', from('A', {}, {}, { last: 'deny' }), { 'first.050': 'admit' }); expect(a.state.f['s4']).toMatchObject({ guilty: true }); expect(a.path).toEqual(expect.arrayContaining(['first.090', 'pre.020', 'fear.030', 'home.070', 'night.020'])); expect(a.path).not.toContain('file.040');
    const back = run('S4', from('C', {}, {}, {}), { 'first.060': 'admit', 'file.040': 'yes' }); expect(back.state.f['s4']).toMatchObject({ guilty: false }); expect(back.path).toContain('pre.030');
    const keep = run('S4', from('C', {}, {}, {}), { 'first.060': 'admit', 'file.040': 'no' }); expect(keep.path).toEqual(expect.arrayContaining(['file.050', 'home.080', 'night.050']));
  });
  it('騙過太太，才會看到她到處替你說話；律師知道實情就不會說是高啟仁', () => {
    expect(run('S4', from('A', {}, {}, { wife: 'not' }), { 'first.050': 'deny' }).path).toContain('home.050'); expect(run('S4', from('A', {}, {}, {})).path).not.toContain('home.050');
    expect(run('S4', from('A', {}, {}, {}), { 'gao.030': 'push' }).path).toContain('gao.040'); expect(run('S4', from('A', {}, { say: 'part' }, {}), { 'gao.030': 'push' }).path).toContain('gao.050');
  });
  it('後面接第五章；隨機玩 500 次', () => {
    expect(chapterAfter(BOOK, run('S4', from('A', {}, {}, {})).steps.at(-1)!.game)?.chapter.id).toBe('S5');
    randomPlays('S4', 500, [from('A', { car: 'yes', book: 'burn' }, {}, { last: 'admit', wife: 'not' }), from('B', { car: 'hide' }, { say: 'part' }, { last: 'deny' }), from('C', {}, { say: 'part' }, {}), from('C', {}, {}, { last: 'admit' })], 20270404);
  });
});
