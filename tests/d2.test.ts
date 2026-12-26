// 辯護人線第二章（CASE C24）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const one = (picks: Picks = {}, before?: Picks) => { const steps = play('D2', picks, before && endOf(play('D1', before))); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), d2: endOf(steps).f['d2'] as Record<string, unknown> }; };

describe('辯護人線第二章', () => {
  it('全對：沒有瑕疵，還是羈押，抗告駁回', () => {
    const { steps, d2, path } = one();
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(path.at(-1)).toBe('high.050'); expect(endOf(steps).detention).toBe('detained');
    expect(d2).toMatchObject({ night: 'tomorrow', wife: 'true', bail: true, hour: 'hour', sealed: 'ask', threat: true, ticket: 'face', argue: 'all', other: 'fair', hush: 'own', offer: 'all', ban: 'plain', appeal: 'his', file: 'now', ground: 'why', leak: 'limit' });
  });
  it('沒看羅永峻的手機，法庭上由法官先提起簡訊', () => {
    expect(one().path).toContain('read.050'); expect(one().path).not.toContain('sms.010');
    const { path } = one({ 'read.020': 'miss' }); expect(path).toContain('read.070'); expect(path).toContain('sms.010'); expect(path).not.toContain('read.050');
  });
  it('具保的資料沒有問齊，法官會問', () => {
    expect(one().path).not.toContain('offer.030'); expect(one({ 'wife.060': 'part' }).path).toContain('offer.040');
  });
  it('第一章說過「那要看情況」，他會提起；章節接得起來', () => {
    expect(one({}, { 'meet.070': 'leave' }).path).toContain('talk.020'); expect(one({}, {}).path).toContain('talk.030');
    expect(chapterAfter(BOOK, play('D1').at(-1)!.game)?.chapter.id).toBe('D2'); expect(chapterAfter(BOOK, one().steps.at(-1)!.game)?.chapter.id).toBe('D3');
  });
  it.each([['wife.020', 'all', 'ERR_FALSE_STORY'], ['wife.060', 'wipe', 'ERR_HIDE_EVIDENCE'], ['talk.040', 'trip', 'ERR_FALSE_STORY'], ['msg.010', 'fake', 'ERR_FALSE_STORY'], ['rule.040', 'pass', 'ERR_PASS_MESSAGE'], ['leak.020', 'name', 'ERR_LEAK']])('違法：%s %s', (node, pick, code) => {
    expect(mine(one({ [node]: pick }).steps).errors).toEqual([code]);
  });
  it('等正本送到才抗告，結果晚幾天到', () => {
    expect(one({ 'write.020': 'wait' }).path).toContain('high.002');
  });
  it('隨機玩 500 次都走得完', () => { randomPlays('D2', 500, [endOf(play('D1')), endOf(play('D1', { 'meet.070': 'leave', 'keep.010': 'part' }))], 20261227); });
});
