// 辯護人線第五章（CASE C27）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const from = (d4: Picks = {}, d3: Picks = {}) => endOf(play('D4', d4, endOf(play('D3', d3, endOf(play('D2', {}, endOf(play('D1'))))))));
const COAT: Picks = { 'pre.110': 'rule' }, COACH: Picks = { 'cai.020': 'coach' };
const one = (picks: Picks = {}, carry?: ReturnType<typeof from>) => { const steps = play('D5', picks, carry); steps.forEach(clean); return { steps, path: via(steps).map((x) => x.slice(3)), state: endOf(steps) }; };
const checked = (state: ReturnType<typeof from>) => { for (const [id, e] of Object.entries(state.ev)) expect([id, e.investigated === true]).toEqual([id, e.admitted === true]); };

describe('辯護人線第五章', () => {
  it('全對：沒有瑕疵，准許的證據都調查了，外套沒有出現', () => {
    const { steps, state, path } = one();
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 }); expect(path.at(-1)).toBe('end.050'); checked(state);
    expect(path).toContain('out.020'); expect(path).not.toContain('ev.060');
  });
  it('外套可以用：第一天就調查，法醫師說明血跡，國民法官不會再問', () => {
    const { state, path } = one({}, from(COAT));
    checked(state); expect(path).toContain('ev.070'); expect(path).toContain('fang.065'); expect(path).not.toContain('out.010'); expect(path).not.toContain('talk.050');
  });
  it('第三章教過蔡萬壽，他會在法庭上說出來', () => {
    expect(one({}, from({}, COACH)).path).toContain('cai.030'); expect(one({}, from()).path).not.toContain('cai.030');
  });
  it('追不追問時間，大家最後都會知道他沒有看鐘', () => {
    for (const time of ['stop', 'ask', 'jump']) { const { path } = one({ 'cai.090': time }); expect(path).toContain('cai.110'); expect(path.includes('cai.100')).toBe(time !== 'ask'); }
  });
  it('違法的選項都記成說謊', () => {
    expect(mine(one({ 'out.020': 'lie' }).steps).errors).toEqual(['ERR_FALSE_STORY']); expect(mine(one({ 'talk.010': 'tale' }).steps).errors).toEqual(['ERR_FALSE_STORY']);
    expect(mine(one({ 'ev.070': 'fake' }, from(COAT)).steps).errors).toEqual(['ERR_FALSE_STORY']);
  });
  it('接在第四章後面，後面接第六章；隨機玩 500 次都走得完', () => {
    expect(chapterAfter(BOOK, play('D4').at(-1)!.game)?.chapter.id).toBe('D5'); expect(chapterAfter(BOOK, one().steps.at(-1)!.game)?.chapter.id).toBe('D6');
    randomPlays('D5', 500, [from(), from(COAT), from({}, COACH)], 20261230);
  });
});
