// 每局的變化（P16a，CASE C42）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { NOTES } from '../src/content/n3.ts';
import { CARDS, told } from '../src/content/deck.ts';
import { drawDeck, start } from '../src/engine/engine.ts';
import { apply, freshState, type State } from '../src/engine/state.ts';
import { guiltD, guiltOf } from '../src/rules/verdict.ts';
import { clean, endOf, play, randomPlays, via, type Picks } from './routes.ts';

const CH = ['J3', 'K3', 'A5', 'D5', 'S5', 'C2', 'N2'] as const;
type Deck = { cai?: true; ruan?: true; gao?: true };
const from = (id: string, deck: Deck, truth: State['truth'] = 'A') => { const s = freshState(truth); apply(BOOK.story(id).chapter.init, s, () => {}); s.f['deck'] = deck; return s; };
const run = (id: string, deck: Deck, picks: Picks = {}) => { const steps = play(id, picks, from(id, deck)); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const words = (r: ReturnType<typeof run>) => r.steps.map((x) => x.node?.text ?? '').join('｜');

describe('每局的變化', () => {
  it('每一局抽兩張，三種組合都會出現；亂數是 0 時不抽；只有第一章才抽', () => {
    const all = new Set([0.01, 0.2, 0.4, 0.5, 0.7, 0.99].map((r) => Object.keys(drawDeck(() => r)).sort().join())); expect(all).toEqual(new Set(['gao,ruan', 'cai,gao', 'cai,ruan'])); expect(drawDeck(() => 0)).toEqual({});
    const deck = (id: string, r: number) => start(BOOK, id, { random: () => r }).game.state.f['deck']; for (const id of ['J1', 'A1', 'D1', 'S1', 'C1', 'N1']) expect(Object.keys(deck(id, 0.5) as object)).toHaveLength(2);
    for (const id of CH) expect(deck(id, 0.5)).toBeUndefined();
  });
  it('和上一局一樣就再抽一次；接下一章時不會變', () => {
    const list = [0.1, 0.1, 0.5, 0.5, 0.9, 0.9]; let i = 0; const g = start(BOOK, 'A1', { random: () => list[i++ % 6]!, last: drawDeck(() => 0.5) }).game.state; expect(g.f['deck']).not.toEqual(drawDeck(() => 0.5));
    expect(start(BOOK, 'A2', { carry: g, random: () => 0.7 }).game.state.f['deck']).toEqual(g.f['deck']);
  });
  it('沒有抽到，走過的每一格都是原本的', () => { for (const id of CH) expect(run(id, {}).path.filter((x) => /^(mix|ref|vid|rvid)\.0(?!00|01)|x$/.test(x))).toEqual([]); });
  it('阮氏秋在螢幕裡：人不在場，選過的旗標一樣', () => {
    for (const id of CH) { const a = run(id, {}), b = run(id, { ruan: true }); expect(b.steps.every((x) => !x.game.state.view.seats.witness_ruan)).toBe(true); expect(b.steps.some((x) => x.game.state.view.screen === 'video')).toBe(true); expect(b.steps.at(-1)!.game.state.view.screen).toBe(a.steps.at(-1)!.game.state.view.screen); const { card, ...rest } = b.s.f; expect(Object.keys((card ?? {}) as object)).toEqual(id === 'C2' ? ['v'] : []); expect(rest).toEqual({ ...a.s.f, deck: { ruan: true } }); }
  });
  it('高啟仁拒絕回答：後面不會再說他去買菸', () => { for (const id of CH) { const r = run(id, { gao: true }); expect((r.s.f['card'] as { gao: string }).gao).toBe('silent'); expect(words(r)).toContain('不回答'); expect(words(r)).not.toContain('買菸'); } });
  it('蔡萬壽：問得好就說清楚，證據分數不變；問不好少一分', () => {
    for (const id of ['J3', 'K3', 'A5', 'D5', 'S5', 'N2']) expect((run(id, { cai: true }).s.f['card'] as { cai: string }).cai).toBe(id === 'D5' || id === 'S5' ? 'blur' : 'clear');
    const j = run('J3', {}).s, score = (card: object) => { const s = structuredClone(j); s.f['card'] = card; return guiltOf(s); }; expect(score({ cai: 'blur' })).toBe(score({}) - 1); expect(score({ gao: 'silent' })).toBe(score({}) + 1); expect(score({ cai: 'clear' })).toBe(score({}));
    const n = from('N4', {}); expect(guiltD(n)).toBe(4); n.f['card'] = { cai: 'blur', gao: 'silent' }; expect(guiltD(n)).toBe(4);
  });
  it('國民法官的筆記跟著不同；每一句只列一次', () => {
    expect(NOTES.gao.map(([id]) => id)).toEqual(['turn', 'bike', 'out', 'turn2', 'out2']); for (const k of ['car', 'ruan', 'cai'] as const) expect(NOTES[k]).toHaveLength(3);
    const two = run('N2', { gao: true }).s; const s3 = endOf(play('N3', {}, two)); expect(endOf(play('N4', {}, s3)).f['card']).toEqual({ gao: 'silent' }); expect((s3.f['n3'] as { trust: string }).trust).toBeTruthy();
  });
  it('結局頁列得出來；三張一起、兩張一起，隨機玩都走得完', () => {
    expect(told({ deck: { cai: true, gao: true } })).toEqual([CARDS.cai, CARDS.gao]); expect(told({})).toEqual([]);
    for (const [i, id] of CH.entries()) randomPlays(id, 120, [from(id, { cai: true, ruan: true }), from(id, { ruan: true, gao: true }, 'C'), from(id, { cai: true, gao: true }, 'B')], 20271 + i);
  });
});
