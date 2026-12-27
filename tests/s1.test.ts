// 被告線第一章（CASE C29）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, visibleDocs, docBody } from '../src/engine/engine.ts';
import { freshState, type State } from '../src/engine/state.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const one = (truth: State['truth'], picks: Picks = {}) => { const steps = play('S1', picks, freshState(truth)); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), state: endOf(steps) }; };
const only: Record<State['truth'], string[]> = { A: ['shop.040', 'debt.050', 'night.060', 'after.020', 'after.022'], B: ['night.070', 'after.030', 'after.032'], C: ['night.080', 'after.040', 'after.042', 'day.030', 'end.020'] };

describe('被告線第一章', () => {
  it('三種真相各有自己的記憶，不會混在一起', () => {
    for (const t of ['A', 'B', 'C'] as const) { const { path } = one(t); for (const k of ['A', 'B', 'C'] as const) for (const id of only[k]) expect([t, id, path.includes(id)]).toEqual([t, id, k === t]); expect(path.at(-1)).toMatch(/^end/); }
  });
  it('妥當的選項：沒有瑕疵，也沒有同意搜車', () => {
    const { steps, state } = one('C'); expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(state.f['s1']).toMatchObject({ door: 'read', ask: 'why', car: 'no', kin: 'tell', law: 'look' });
  });
  it('推開警察是違法；同意搜車會留下紀錄', () => {
    expect(mine(one('A', { 'knock.020': 'push' }).steps).errors).toEqual(['ERR_RESIST']); expect(one('A', { 'knock.080': 'yes' }).path).toContain('car.025');
  });
  it('「只有你知道的事」照真相寫，三種不一樣', () => {
    const page = (t: State['truth']) => { const { steps } = one(t); const g = steps.at(-1)!.game; const d = visibleDocs(BOOK.story('S1'), g.state).find((x) => x.id === 's1.mind')!; return docBody(d, g.state).join(''); };
    expect(new Set((['A', 'B', 'C'] as const).map(page)).size).toBe(3); expect(page('C')).toContain('不是你做的');
  });
  it('後面接第二章；隨機玩 500 次都走得完', () => {
    expect(chapterAfter(BOOK, one('A').steps.at(-1)!.game)?.chapter.id).toBe('S2'); randomPlays('S1', 500, [freshState('A'), freshState('B'), freshState('C')], 20270101);
  });
});
