// 辯護人線第六章（CASE C28）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';
import { epilogue } from '../src/rules/verdict.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

/** 從第一章一路接到第五章；picks 的代號不用寫章名 */
const upTo5 = (picks: Record<string, Picks> = {}) => ['D1', 'D2', 'D3', 'D4', 'D5'].reduce<State | undefined>((s, id) => endOf(play(id, picks[id], s)), undefined)!;
const six = (picks: Picks = {}, carry?: State) => { const steps = play('D6', picks, carry && structuredClone(carry)); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const COAT = { D4: { 'pre.110': 'rule' } }, five = upTo5(), coat = upTo5(COAT);

describe('辯護人線第六章', () => {
  it('六章接起來：外套排除、全對，判無罪，第二審維持以後確定', () => {
    expect(BOOK.story('D6').chapter.after).toBe('D5'); expect(chapterAfter(BOOK, play('D5').at(-1)!.game)?.chapter.id).toBe('D6');
    const { steps, s, path } = six({}, five);
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(s.score.guilt).toBe(4); expect(s.verdict).toEqual({ luo: 'none', he: 'none' });
    expect(path).toEqual(expect.arrayContaining(['blank.020', 'tell.020', 'back.020', 'free.020', 'faith.050'])); expect(path).not.toContain('up.020');
    expect(epilogue(s).courts.map((c) => c.result)).toEqual(['沈柏舟無罪。', '上訴駁回，維持第一審的判決。']);
  });
  it('外套可以用：全部說清楚才會無罪，少說一項就是有罪', () => {
    const best = six({}, coat); expect(best.s.score.guilt).toBe(7); expect(best.s.verdict!.luo).toBe('none'); expect(best.path).not.toContain('blank.020');
    for (const picks of [{ 'gao.010': 'skip' }, { 'argue.040': 'heart' }, { 'argue.040': 'sure' }] as Picks[]) expect(six(picks, coat).s.verdict!.luo).toBe('murder');
    expect(six({}, upTo5({ ...COAT, D5: { 'ev.070': 'none' } })).s.verdict!.luo).toBe('murder');
  });
  it('外套排除了，還是可能因為說謊、說過頭失去信用，判有罪', () => {
    expect(six({ 'argue.040': 'heart' }, five).s.verdict!.luo).toBe('none');
    expect(six({ 'argue.040': 'sure', 'gao.010': 'blame' }, five).s.verdict!.luo).toBe('murder');
    expect(six({ 'argue.040': 'sure', 'blank.020': 'lie' }, five).s.verdict!.luo).toBe('murder');
  });
  it('有罪：對刑度表示過意見，刑度比較輕；走到最高法院，再看要不要聲請再審', () => {
    const G = { 'gao.010': 'skip' }, years = six(G, coat); expect(years.s.sentence).toEqual({ luo: 15, he: 15, total: 24 });
    for (const mild of ['none', 'sorry']) expect(six({ ...G, 'pen.020': mild }, coat).s.sentence!.total).toBe('life');
    expect(years.path).toEqual(expect.arrayContaining(['up.020', 'high.060', 'new.040', 'faith.040'])); expect(years.path).not.toContain('back.020');
    expect(epilogue(years.s).courts.at(-1)!.court).toBe('聲請再審'); expect(epilogue(six({ ...G, 'new.020': 'wait' }, coat).s).courts).toHaveLength(3);
  });
  it('辯護人的瑕疵不是法院的瑕疵；說謊都記成錯誤', () => {
    const { s, steps } = six({ 'blank.020': 'lie', 'alt.020': 'push' }, five); expect((s.f['j5'] as { up: { ground: string } }).up.ground).toBe('clean'); expect(mine(steps).errors).toEqual(['ERR_FALSE_STORY', 'ERR_FALSE_STORY']);
  });
  it('三種真相都有對得上的結語；後面沒有章節；隨機玩 600 次都走得完', () => {
    expect(BOOK.story('D6').ending!.match.at(-1)!.if).toEqual({}); expect(chapterAfter(BOOK, six().steps.at(-1)!.game)).toBeUndefined();
    randomPlays('D6', 600, [five, coat, upTo5({ D3: { 'cai.020': 'coach' } })], 20261231);
  });
});
