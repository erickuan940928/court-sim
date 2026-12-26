// 檢察官線第六章（CASE C22）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import { freshState, apply, type State } from '../src/engine/state.ts';
import { epilogue } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

/** 從第一章一路接到第五章；picks 的代號不用寫章名 */
const upTo5 = (picks: Record<string, Picks> = {}) => ['A1', 'A2', 'A3', 'A4', 'A5'].reduce<State | undefined>((s, id) => endOf(play(id, picks[id], s)), undefined)!;
const six = (picks: Picks = {}, carry?: State) => { const steps = play('A6', picks, carry); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)), a6: endOf(steps).f['a6'] as Record<string, unknown> }; };
/** 從預設狀態改幾個地方 */
const from = (change: (s: State) => void) => { const s = freshState('A'); apply(BOOK.story('A6').chapter.init, s, () => {}); change(s); return s; };
const noCoat = from((s) => { s.ev['E4'] = { admitted: false, investigated: false }; });

describe('檢察官線第六章', () => {
  it('六章接起來：全對判有罪，沒有瑕疵，走到指揮執行', () => {
    const five = upTo5();
    expect(BOOK.story('A6').chapter.after).toBe('A5'); expect(chapterAfter(BOOK, play('A5').at(-1)!.game)?.chapter.id).toBe('A6');
    const { steps, s, path } = six({ 'pen.020': 'years' }, five);
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(s.score.guilt).toBe(7);
    expect(s.verdict).toEqual({ luo: 'murder', he: 'murder' }); expect(s.sentence).toEqual({ luo: 15, he: 15, total: 24 });
    expect(path).toEqual(expect.arrayContaining(['jail.050', 'jail.110'])); expect(epilogue(s).courts).toHaveLength(3);
  });
  it('求刑會影響刑度，但是死刑要把條件全部說清楚', () => {
    expect(six({ 'pen.020': 'life' }).s.sentence!.total).toBe('life');
    expect(six({ 'pen.020': 'crowd' }).s.sentence!.total).toBe(24);
    const short = six({ 'pen.020': 'death', 'pen.030': 'short' }); expect(short.s.sentence!.total).toBe('life'); expect(short.path).toContain('say.034');
    const full = six({ 'pen.020': 'death' }); expect(full.s.sentence!.total).toBe('death'); expect(full.a6['end']).toBe('death');
    expect(full.path).toEqual(expect.arrayContaining(['up.210', 'dead.010'])); expect(full.path).not.toContain('up.040');
    expect(epilogue(full.s).courts[2]!.result).toBe('上訴駁回，死刑確定。');
  });
  it('死刑：可以執行，也可以在三天內請法務部再審核', () => {
    const go = six({ 'pen.020': 'death', 'exec.070': 'go' }); expect(go.path).toEqual(expect.arrayContaining(['exec.1792', 'exec.194', 'exec.230', 'exec.420']));
    const skip = six({ 'pen.020': 'death', 'exec.070': 'go', 'exec.172': 'skip' }); expect(skip.path).toContain('exec.180'); expect(skip.path.some((x) => x.startsWith('exec.174') || x.startsWith('exec.179'))).toBe(false); expect(go.path).not.toContain('exec.300');
    expect(epilogue(go.s).courts.at(-1)!.court).toBe('執行');
    const stop = six({ 'pen.020': 'death', 'exec.070': 'stop' }); expect(stop.path).toContain('exec.320'); expect(stop.path).not.toContain('exec.100');
    expect(epilogue(stop.s).courts.at(-1)!.court).toBe('停止執行');
    expect(six({ 'pen.020': 'life' }).path.some((x) => x.startsWith('exec.'))).toBe(false);
  });
  it('論告說證據不足，或外套被排除，都是無罪', () => {
    const doubt = six({ 'argue.020': 'doubt' }); expect(doubt.s.verdict!.luo).toBe('none'); expect(doubt.path).not.toContain('pen.020');
    const none = six({}, structuredClone(noCoat)); expect(none.s.verdict!.luo).toBe('none'); expect(none.path).toContain('argue.015'); expect(none.s.view.date).toMatch(/^2028-01-25/);
  });
  it('無罪以後不上訴，第一審就確定；上訴的話高等法院維持', () => {
    const stop = six({ 'argue.020': 'doubt', 'up.040': 'stop' }); expect(epilogue(stop.s).courts).toHaveLength(1); expect(stop.path).not.toContain('high.010'); expect(stop.s.view.date).toMatch(/^2027-08-10/);
    const up = six({ 'argue.020': 'doubt', 'up.040': 'appeal' }); expect(epilogue(up.s).courts.map((c) => c.result)).toEqual(['沈柏舟無罪。', '上訴駁回，維持第一審的判決。']);
  });
  it('疑點沒說清楚剩剛好六票；再加上教過證人，就不到六票', () => {
    expect(six({ 'argue.160': 'hide' }).s.verdict!.luo).toBe('murder');
    const coach = from((s) => { (s.f['a4'] as Record<string, unknown>)['prep'] = 'coach'; });
    expect(six({}, structuredClone(coach)).s.verdict!.luo).toBe('murder'); expect(six({ 'argue.160': 'hide' }, structuredClone(coach)).s.verdict!.luo).toBe('none');
  });
  it('提到被排除的筆錄：高等法院撤銷，重新判決；死刑改成無期徒刑', () => {
    const s = six({ 'argue.100': 'police' }); expect(s.s.errors.map((e) => e.code)).toEqual(['ERR_EXCLUDED_MENTION']); expect(s.path).toContain('high.035');
    const d = six({ 'argue.100': 'police', 'pen.020': 'death' }); expect(d.a6['end']).toBe('life'); expect(d.path).toContain('jail.100'); expect(d.path).not.toContain('jail.050');
  });
  it('沒有被羈押：先傳喚再執行', () => {
    const free = from((s) => { s.detention = 'released'; });
    const { path } = six({ 'pen.020': 'years' }, free); expect(path).toEqual(expect.arrayContaining(['say.072', 'jail.020', 'jail.050']));
  });
  it('打聽評議是違法；偵查中的瑕疵不會變成審理的瑕疵', () => {
    expect(mine(six({ 'wait.010': 'peek' }).steps).errors).toEqual(['ERR_CONTACT']);
    const { s } = six({}, from((x) => { x.choices.push({ node: 'A1.scene.010', choice: 'x', verdict: 'flaw', step: '', date: '2026-10-17' }); }));
    expect((s.f['j5'] as { up: { ground: string } }).up.ground).toBe('clean');
  });
  it('接著前面不同的玩法隨機玩 600 次，都走得完（每一格都走到，由內容檢查確認）', () => {
    randomPlays('A6', 600, [upTo5(), upTo5({ A3: { 'decide.030': 'drop' } }), upTo5({ A3: { 'gao.010': 'skip' }, A4: { 'meet.010': 'coach' } }), structuredClone(noCoat)], 20261226);
  });
});
