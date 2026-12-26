// 辯護人線第三章（CASE C25）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const from = (d1: Picks = {}, d2: Picks = {}) => endOf(play('D2', d2, endOf(play('D1', d1))));
const one = (picks: Picks = {}, carry?: ReturnType<typeof from>) => { const steps = play('D3', picks, carry); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), d3: endOf(steps).f['d3'] as Record<string, unknown> }; };

describe('辯護人線第三章', () => {
  it('全對：沒有瑕疵，還是延長羈押、起訴', () => {
    const { steps, d3, path } = one();
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(path.at(-1)).toBe('end.030'); expect(endOf(steps).detention).toBe('detained');
    expect(d3).toMatchObject({ paper: 'look', letter: 'none', plea: 'his', told: true, how: 'ask', req: 'all', cai: 'plain', psych: 'talk', more: 'less', kin: 'hear', secret: 'keep', say: 'his', times: 'all' });
  });
  it('第一章說過「那要看情況」，袖口的血晚一個月才說', () => {
    const early = one().path, late = one({}, from({ 'meet.070': 'leave' })).path;
    expect(early).toContain('plea.050'); expect(early).not.toContain('mind.060'); expect(late).toContain('plea.060'); expect(late).toContain('mind.060'); expect(late).not.toContain('plea.050');
  });
  it('有沒有請求保全後巷的監視器，檢察官的說法不一樣，但是都查得到 22:02', () => {
    expect(one({}, from()).path).toContain('inq.050'); const { path } = one({}, from({ 'keep.010': 'part' })); expect(path).toContain('inq.060'); expect(path).not.toContain('inq.050');
  });
  it('第二章把名字告訴太太，這一章會提起', () => {
    expect(one().path).not.toContain('gao.015'); expect(one({}, from({}, { 'leak.020': 'name' })).path).toContain('gao.015');
  });
  it('延長羈押時說得具體，太太可以去看他', () => {
    expect(one().path).toContain('more.045'); expect(one({ 'more.020': 'pity' }).path).not.toContain('more.045');
  });
  it.each([['letter.020', 'both', 'ERR_PASS_MESSAGE'], ['gao.020', 'news', 'ERR_LEAK'], ['cai.020', 'coach', 'ERR_COACH']])('違法：%s %s', (node, pick, code) => {
    expect(mine(one({ [node]: pick }).steps).errors).toEqual([code]);
  });
  it('接在第二章後面，後面接第四章；隨機玩 500 次都走得完', () => {
    expect(chapterAfter(BOOK, one().steps.at(-1)!.game)?.chapter.id).toBe('D4');
    randomPlays('D3', 500, [from(), from({ 'meet.070': 'leave', 'keep.010': 'part' }, { 'leak.020': 'name' })], 20261228);
  });
});
