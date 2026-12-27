// 被告線第二章（CASE C30）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, visibleDocs } from '../src/engine/engine.ts';
import { freshState, type State } from '../src/engine/state.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

type Truth = State['truth'];
const from = (truth: Truth, s1: Record<string, string> = {}) => { const s = freshState(truth); s.f['s1'] = { mouth: 'fine', debt: 'own', fight: 'plan', wife: 'true', book: 'keep', law: 'look', door: 'read', ask: 'why', car: 'no', kin: 'tell', ...s1 }; return s; };
const one = (truth: Truth, picks: Picks = {}, s1?: Record<string, string>) => { const steps = play('S2', picks, from(truth, s1)); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), state: endOf(steps) }; };
const page = (r: ReturnType<typeof one>, id: string) => { const g = r.steps.at(-1)!.game; return docBody(visibleDocs(BOOK.story('S2'), g.state).find((x) => x.id === id)!, g.state).join(''); };

describe('被告線第二章', () => {
  it('妥當的選項：沒有瑕疵；一定被羈押、禁見', () => {
    const { steps, state } = one('C'); expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(state.f['s2']).toMatchObject({ counsel: 'ask', paper: 'ask', say: 'truth', ruled: true }); expect(state.detention).toBe('detained');
  });
  it('真相只留在旁白：有做和沒做看到的不一樣，不會混在一起', () => {
    const guilty = ['push.050', 'meet.050', 'dizzy.050', 'court.170'], other = ['push.040', 'meet.055', 'dizzy.040', 'court.160', 'jail.120'];
    for (const t of ['A', 'B', 'C'] as const) { const { path } = one(t); for (const id of guilty) expect([t, id, path.includes(id)]).toEqual([t, id, t !== 'C']); for (const id of other) expect([t, id, path.includes(id)]).toEqual([t, id, t === 'C']); }
    expect(one('A').path).toContain('ask.060'); expect(one('B').path).toContain('ask.063'); expect(one('C').path).toContain('ask.066');
  });
  it('跟律師說了是自己做的，她就不會替他說沒有做', () => {
    const told = one('A'); expect(told.path).toEqual(expect.arrayContaining(['meet.060', 'ask.115', 'ask.120', 'jail.100'])); expect(page(told, 's2.lawyer')).toContain('是我做的');
    const lied = one('A', { 'meet.050': 'part' }); expect(lied.path).toEqual(expect.arrayContaining(['meet.070', 'ask.110', 'jail.110'])); expect(page(lied, 's2.lawyer')).toContain('那不是真的');
  });
  it('第一章的選擇會跟過來', () => {
    const p = one('B', {}, { car: 'yes', door: 'push', book: 'burn', kin: 'dont' }).path; expect(p).toEqual(expect.arrayContaining(['coat.020', 'early.050', 'court.085', 'court.110', 'meet.150'])); for (const id of ['coat.030', 'court.080', 'court.115', 'meet.155']) expect(p).not.toContain(id);
  });
  it('撕筆錄、說警察打他是違法；緘默和否認不算錯', () => {
    expect(mine(one('C', { 'paper.020': 'tear', 'dizzy.060': 'police' }).steps).errors).toEqual(['ERR_TEAR', 'ERR_FALSE_STORY']);
    expect(mine(one('C', { 'coat.040': 'mute', 'court.180': 'notme', 'court.040': 'mute', 'meet.055': 'none' }).steps).flaws).toBe(0);
  });
  it('後面接第三章；第一章的案卷還在；隨機玩 500 次都走得完', () => {
    expect(chapterAfter(BOOK, one('A').steps.at(-1)!.game)?.chapter.id).toBe('S3'); expect(page(one('C'), 's1.mind')).toContain('不是你做的'); randomPlays('S2', 500, [from('A'), from('B', { car: 'yes', door: 'run' }), from('C', { door: 'push', book: 'burn', kin: 'dont' })], 20270202);
  });
});
