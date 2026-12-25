import { describe, expect, it } from 'vitest';
import { nodes } from '../src/content/j4.ts';
import { BOOK } from '../src/content/story.ts';
import { walkTo } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';
import { endOf, few, mine, NO_DOUBT, play, three, via, type Picks } from './routes.ts';

const at = (list: string[]) => list.map((x) => `J4.${x}`);
const ok = () => endOf(play('J3', {}, three()));
const late = () => endOf(play('J3', NO_DOUBT, three()));
const less = () => endOf(play('J3', {}, few()));
const heard = (s: State) => Object.entries(s.ev).flatMap(([id, e]) => (e.investigated ? [id] : [])).join();

describe('第四章的固定路線', () => {
  const routes: [string, () => State, Picks, string[], string[], string[], number | null, string | undefined][] = [
    ['全部妥適', ok, {}, ['open.080', 'fang.090', 'final.030'], [], [], 0, 'E1,E2,E3,E4,E6,E8,E9,E10,E11,E12,E13'],
    ['沒有更新審判', late, { 'open.100': 'goLate' }, ['close.022'], [], ['ERR_NO_RENEWAL'], null, undefined],
    ['有更新審判', late, {}, ['open.110'], [], [], 0, undefined],
    ['辯護人不在就開始', ok, { 'open.030': 'start' }, ['open.068'], [], ['ERR_NO_COUNSEL'], null, undefined],
    ['漏掉最後陳述', ok, { 'step.200': ['family', 'sargue', 'close'] }, ['close.015'], [], ['ERR_NO_FINAL_STATEMENT'], null, undefined],
    ['漏掉家屬', ok, { 'step.200': ['sargueEarly', 'finalSkip'] }, [], ['family.010'], [], 2, undefined],
    ['漏掉通聯紀錄', ok, { 'exh.170': 'skip' }, ['exh.178'], [], ['ERR_NOT_INVESTIGATED'], null, 'E1,E2,E3,E4,E6,E8,E9,E10,E11,E13'],
    ['鑑定人沒來', less, { 'exh.110': 'now' }, ['fang.900', 'qiu.900', 'argue.030'], [], [], null, 'E1,E2,E3,E5,E6,E7,E8,E11,E12'],
  ];
  it.each(routes)('%s', (_, from, picks, need, never, errors, flaws, evidence) => {
    const steps = play('J4', picks, from());
    expect(via(steps)).toEqual(expect.arrayContaining(at(need)));
    for (const x of at(never)) expect(via(steps)).not.toContain(x);
    expect(mine(steps).errors).toEqual(errors);
    if (flaws !== null) expect(mine(steps).flaws).toBe(flaws);
    if (evidence) expect(heard(endOf(steps))).toBe(evidence);
  });
  it('全部妥適時告知過傷害致死罪', () => expect(endOf(play('J4', {}, ok())).notice.lesser).toBe(true));
  it('每一格都找得到路', () => { for (const n of nodes) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); }, 60000);
});
