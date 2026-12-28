// 辯護人線第四章（CASE C26）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const from = (d3: Picks = {}) => endOf(play('D3', d3, endOf(play('D2', {}, endOf(play('D1'))))));
const one = (picks: Picks = {}, carry?: ReturnType<typeof from>) => { const steps = play('D4', picks, carry); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), state: endOf(steps) }; };
const admitted = (picks: Picks, id: string) => (one(picks).state.ev as Record<string, { admitted?: boolean }>)[id]?.admitted;

describe('辯護人線第四章', () => {
  it('全對：沒有瑕疵，警詢筆錄和外套都不能用，由國民法官審判', () => {
    const { steps, state, path } = one();
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(path.at(-1)).toBe('hall.320'); expect(state.route).toBe('citizen');
    for (const id of ['E4', 'E5', 'E7']) expect(admitted({}, id)).toBe(false);
    expect(admitted({}, 'E12')).toBe(true);
  });
  it('外套要說得出為什麼嚴重，才會排除；警詢筆錄怎麼說都不能用', () => {
    for (const coat of ['rule', 'plant']) expect(admitted({ 'pre.110': coat }, 'E4')).toBe(true);
    for (const e5 of ['law', 'beat', 'let']) expect(admitted({ 'pre.030': e5 }, 'E5')).toBe(false);
  });
  it('聲請不由國民法官審理：理由不具體一定被駁回；亂數是 0 時，理由具體也駁回', () => {
    for (const why of ['news', 'dumb', 'long']) { const { path, state } = one({ 'nine.010': 'apply', 'nine.020': why }); expect(path).toContain('nine.040'); expect(path).not.toContain('nine.060'); expect(state.route).toBe('citizen'); }
    expect(one({ 'nine.010': 'stay' }).path).toContain('nine.060');
  });
  it('第三章教過蔡萬壽、把祕密告訴羅以恩，這一章會被提出來', () => {
    expect(one().path).not.toContain('pre.160'); expect(one().path).not.toContain('pre.024');
    expect(one({}, from({ 'cai.020': 'coach' })).path).toContain('pre.160'); expect(one({}, from({ 'kin.050': 'tell' })).path).toContain('pre.026');
  });
  it.each([['pre.030', 'beat'], ['pre.110', 'plant']])('違法：%s %s', (node, pick) => { expect(mine(one({ [node]: pick }).steps).errors).toEqual(['ERR_FALSE_STORY']); });
  it('接在第三章後面，後面接第五章；隨機玩 500 次都走得完', () => {
    expect(chapterAfter(BOOK, one().steps.at(-1)!.game)?.chapter.id).toBe('D5');
    randomPlays('D4', 500, [from(), from({ 'cai.020': 'coach', 'kin.050': 'tell' })], 20261229);
  });
});
