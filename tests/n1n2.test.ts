// 國民法官線第一、二章（CASE C38、C39）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, visibleDocs } from '../src/engine/engine.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const run = (id: 'N1' | 'N2', picks: Picks = {}, carry?: ReturnType<typeof endOf>) => { const steps = play(id, picks, carry); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const BAD1: Picks = { 'letter.030': 'post', 'form.020': 'mad', 'leave.020': 'hide', 'link.010': 'share', 'hall.040': 'down', 'mom.010': 'tell' };
const BAD2: Picks = { 'open.060': 'write', 'photo.020': 'skip', 'nap.020': 'drift', 'group.010': 'join', 'swap.060': 'fine', 'cai.040': 'who', 'lunch.020': 'lean', 'web.010': 'look' };
const seats = (r: ReturnType<typeof run>, node: string) => r.steps.find((x) => x.game.node === node)!.game.state.view.seats;

describe('國民法官線第一章', () => {
  it('照實說、不外傳：沒有瑕疵；最後是備位 1 號', () => {
    const r = run('N1'); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.path).toEqual(expect.arrayContaining(['letter.040', 'form.030', 'leave.030', 'hall.050', 'draw.030', 'oath.020', 'mom.020'])); expect(r.path).not.toContain('form.040');
  });
  it('做得不好：每一項都有人接住你', () => {
    const r = run('N1', BAD1); expect(mine(r.steps)).toEqual({ errors: [], flaws: 6 }); expect(r.path).toEqual(expect.arrayContaining(['letter.060', 'form.040', 'leave.050', 'link.030', 'hall.060', 'mom.030']));
  });
  it('玩家自己不在畫面裡；抽籤的號碼和法官線一樣；接第二章；隨機玩 500 次', () => {
    const r = run('N1'); expect(r.steps.every((x) => !x.game.state.view.seats.reserve_1)).toBe(true); expect(r.steps.map((x) => x.node?.text ?? '').join('')).toContain('08 號、14 號、02 號、26 號、17 號、05 號'); expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('N2'); randomPlays('N1', 500, [endOf(run('N1', BAD1).steps)], 20270503);
  });
});

describe('國民法官線第二章', () => {
  it('第一天坐備位，第二天坐 5 號；筆記寫在桌上的本子，案卷也有', () => {
    const r = run('N2'); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(seats(r, 'N2.open.020').citizen_5).toBe('citizen5'); expect(seats(r, 'N2.ruan.010').citizen_5).toBeUndefined(); expect(r.steps.every((x) => !x.game.state.view.seats.reserve_1)).toBe(true);
    const at = (node: string) => r.steps.find((x) => x.game.node === node)!.game.state.view; expect(at('N2.nap.070').items.seatR).toBe('notebook'); expect(at('N2.gao.060').items.seat5).toBe('notebook'); expect(at('N2.gao.060').record).toHaveLength(4);
    const notes = docBody(visibleDocs(BOOK.story('N2'), r.s).find((d) => d.id === 'n2.notes')!, r.s); expect(notes).toHaveLength(7); expect(notes.join('')).not.toContain('{');
  });
  it('第一天放空，遞補的時候就接不上；上網查是違法', () => {
    const r = run('N2', BAD2); expect(mine(r.steps)).toEqual({ errors: ['ERR_OUTSIDE'], flaws: 7 }); expect(r.path).toEqual(expect.arrayContaining(['nap.040', 'swap.060', 'photo.050', 'group.030', 'cai.060', 'lunch.040', 'web.030'])); expect(r.path).not.toContain('swap.080'); expect(run('N2').path).not.toContain('swap.060');
  });
  it('筆記都是裁量，沒有對錯；不知道真相；隨機玩 500 次', () => {
    for (const id of ['nap.060', 'ruan.060', 'cai.080', 'gao.050']) expect(BOOK.node(`N2.${id}`).choices!.map((c) => c.verdict)).toEqual(['discretion', 'discretion', 'discretion']);
    expect(JSON.stringify([BOOK.story('N1').nodes, BOOK.story('N2').nodes])).not.toContain('"truth"'); expect(chapterAfter(BOOK, run('N2').steps.at(-1)!.game)?.chapter.id).toBe('N3'); randomPlays('N2', 500, [endOf(run('N1').steps), endOf(run('N1', BAD1).steps)], 20270608);
  });
});
