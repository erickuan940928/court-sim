// 辯護人線第一章（CASE C23）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const one = (picks: Picks = {}) => { const steps = play('D1', picks); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), d1: endOf(steps).f['d1'] as Record<string, unknown> }; };

describe('辯護人線第一章', () => {
  it('全對：沒有瑕疵，證據都請求保全了', () => {
    const { steps, d1, path } = one();
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(path.at(-1)).toBe('end.020');
    expect(d1).toMatchObject({ call: 'tell', stop: 'now', paper: 'note', door: 'out', first: 'rights', help: 'yes', ask: 'refuse', talk: 'his', rest: 'ask', mute: 'note', keep: true, sick: 'send', bruise: 'open' });
  });
  it('先打過電話，到場才能拿出來說', () => {
    expect(one().path).toContain('stop.070'); expect(one({ 'call.030': 'go' }).path).not.toContain('stop.070');
  });
  it('違法的選項各記一個錯誤，而且都會當場被拉回來', () => {
    expect(mine(one({ 'meet.040': 'script' }).steps).errors).toEqual(['ERR_FALSE_STORY']); expect(one({ 'meet.040': 'script' }).path).toContain('meet.065');
    expect(mine(one({ 'meet.120': 'pass' }).steps).errors).toEqual(['ERR_PASS_MESSAGE']); expect(one({ 'meet.120': 'pass' }).path).toContain('meet.130');
    expect(mine(one({ 'sick.050': 'lie' }).steps).errors).toEqual(['ERR_FALSE_STORY']);
  });
  it('是這條線的第一章，後面接第二章；隨機玩 500 次都走得完', () => {
    expect(BOOK.story('D1').chapter.after).toBeUndefined(); expect(chapterAfter(BOOK, one().steps.at(-1)!.game)?.chapter.id).toBe('D2');
    randomPlays('D1', 500, [endOf(one().steps)], 20261226);
  });
});
