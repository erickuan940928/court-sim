// 書記官線第一章（CASE C35）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, visibleDocs } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const run = (picks: Picks = {}) => { const steps = play('C1', picks); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const WORST: Picks = { 'box.040': 'open', 'duty.010': 'desk', 'copy.010': 'swap', 'press.010': 'leak', 'yien.020': 'side', 'first.070': 'mine', 'fix.030': 'change', 'sent.010': 'ask', 'call.010': 'tell', 'vi.010': 'friend', 'note.010': 'none', 'pick.020': 'list', 'rec.020': 'hope' };

describe('書記官線第一章', () => {
  it('妥當的選項：沒有瑕疵，筆錄照他的話記', () => {
    const r = run(); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.s.f['c1']).toEqual({ box: 'report', duty: 'duty', copy: 'both', press: 'refer', yien: 'form', line: 'full', fix: 'note', sent: 'april', call: 'plain', vi: 'court', note: 'early', pick: 'no', rec: 'fix' });
    expect(r.path).not.toContain('first.030'); expect(r.path).not.toContain('fix.065');
  });
  it('每一項都做錯：會被發現，也會打進自己的筆錄裡', () => {
    const r = run(WORST); expect(mine(r.steps)).toEqual({ errors: ['ERR_FALSE_RECORD', 'ERR_LEAK', 'ERR_LEAK'], flaws: 10 });
    expect(r.path).toEqual(expect.arrayContaining(['box.070', 'duty.020', 'copy.030', 'press.030', 'yien.050', 'first.040', 'first.100', 'fix.050', 'fix.065', 'sent.030', 'call.030', 'vi.030', 'note.020', 'pick.040', 'rec.040']));
  });
  it('螢幕上的筆錄跟著選擇變；只留最後六行；存檔裡也有；換場會清掉', () => {
    const at = (picks: Picks, id: string) => run(picks).steps.find((x) => x.game.node === id)!.game.state.view.record;
    expect(at({}, 'C1.first.080')!.at(-1)).toBe('被告答：不承認。我進去的時候，他們已經倒在地上了。'); expect(at({ 'first.070': 'short' }, 'C1.first.090')!.at(-1)).toBe('被告答：否認犯罪。'); expect(at({ 'first.070': 'mine' }, 'C1.first.100')!.at(-1)).toContain('承認到過現場');
    expect(at(WORST, 'C1.fix.065')!.length).toBeLessThanOrEqual(6); expect(at({}, 'C1.fix.080')).toHaveLength(5); expect(at({}, 'C1.rec.010')).toBeUndefined(); expect(at({}, 'C1.rec.020')).toEqual(['測試，一、二、三。']);
  });
  it('案卷裡的筆錄節本和螢幕上一樣', () => {
    const text = (picks: Picks) => { const { state } = run(picks).steps.at(-1)!.game; return docBody(visibleDocs(BOOK.story('C1'), state).find((d) => d.id === 'c1.prep')!, state).join(''); };
    expect(text({})).toContain('他們已經倒在地上了'); expect(text({ 'first.070': 'short' })).not.toContain('倒在地上'); expect(text(WORST)).toContain('偵查卷證一度留在法院');
  });
  it('書記官不知道真相；接第二章；隨機玩 500 次', () => {
    expect(JSON.stringify(BOOK.story('C1').nodes)).not.toContain('"truth"'); expect(chapterAfter(BOOK, run().steps.at(-1)!.game)?.chapter.id).toBe('C2');
    randomPlays('C1', 500, [endOf(run().steps), endOf(run(WORST).steps)], 20270201);
  });
});
