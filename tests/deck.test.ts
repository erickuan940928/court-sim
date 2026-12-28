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
type Deck = { cai?: true; ruan?: true; gao?: true; coat?: true; book?: true; lane?: true; spare?: string };
const from = (id: string, deck: Deck, truth: State['truth'] = 'A') => { const s = freshState(truth); apply(BOOK.story(id).chapter.init, s, () => {}); s.f['deck'] = deck; return s; };
const run = (id: string, deck: Deck, picks: Picks = {}) => { const steps = play(id, picks, from(id, deck)); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };
const words = (r: ReturnType<typeof run>) => r.steps.map((x) => x.node?.text ?? '').join('｜');

describe('每局的變化', () => {
  it('每一局抽兩張，抽得到的組合都會出現；亂數是 0 時不抽；只有第一章才抽', () => {
    const grid = Array.from({ length: 12 }, (_, i) => (i + 0.5) / 12), cards = (line: string) => new Set(grid.flatMap((a) => grid.map((b) => { const l = [a, b, 0.3]; let i = 0; const { spare, ...two } = drawDeck(() => l[i++]!, line); expect(spare).toBeTruthy(); expect(Object.keys(two)).not.toContain(spare); return Object.keys(two).join(); })));
    expect(cards('judge').size).toBe(15); expect(cards('prosecutor').size).toBe(15); expect(cards('defender').size).toBe(15); expect(cards('defendant').size).toBe(10); expect(cards('juror').size).toBe(10); expect(cards('clerk').size).toBe(6);
    expect([...cards('defendant')].join()).not.toContain('book'); expect([...cards('juror')].join()).not.toContain('coat'); expect([...cards('clerk')].join()).not.toMatch(/coat|book/); expect(drawDeck(() => 0)).toEqual({});
    const deck = (id: string, r: number) => start(BOOK, id, { random: () => r }).game.state.f['deck']; for (const id of ['J1', 'A1', 'D1', 'S1', 'C1', 'N1']) expect(Object.keys(deck(id, 0.1) as object).filter((k) => k !== 'spare')).toHaveLength(2);
    for (const id of CH) expect(deck(id, 0.5)).toBeUndefined();
  });
  it('和上一局一樣就再抽一次；接下一章時不會變', () => {
    const list = [0.1, 0.1, 0.9, 0.9]; let i = 0; const last = drawDeck(() => 0.1, 'prosecutor'), g = start(BOOK, 'A1', { random: () => list[i++ % 4]!, last }).game.state; expect(last).toEqual({ cai: true, ruan: true, spare: 'gao' }); expect(g.f['deck']).toMatchObject({ book: true, lane: true });
    expect(start(BOOK, 'A2', { carry: g, random: () => 0.7 }).game.state.f['deck']).toEqual(g.f['deck']);
  });
  it('外套能用才遇得到；不能用就換成備用的那一張，結局頁也照實列出', () => {
    const open = (id: string, deck: Deck, ok: boolean) => { const s = from(id, deck); s.ev['E4']!.admitted = ok; const steps = play(id, {}, s); return { path: via(steps).map((x) => x.slice(3)), s: endOf(steps) }; };
    for (const id of ['J4', 'K2', 'A5', 'D5', 'S5']) { const spare = id === 'S5' ? 'lane' : 'book', has = open(id, { coat: true, cai: true, spare }, true), not = open(id, { coat: true, cai: true, spare }, false);
      expect(has.path, id).toContain('lab.050'); expect(told(has.s.f)).toEqual([CARDS.cai, CARDS.coat]); expect(not.path, id).not.toContain('lab.050'); expect(not.path, id).toContain(spare === 'lane' ? 'alley.100' : 'led.010'); expect(told(not.s.f)).toEqual([CARDS.cai, CARDS[spare]]); }
  });
  it('後巷住戶作證、帳冊原本、外套沒有結論：各少一分，人和物件都收得乾淨', () => {
    for (const id of CH) { const r = run(id, { lane: true }); expect(r.path, id).toContain('alley.100'); expect((r.s.f['card'] as { lane: string }).lane).toBe('heard'); expect(r.s.view.seats['neighbor']).toBeUndefined(); }
    for (const id of ['J4', 'K2', 'A5', 'D5', 'N2']) expect(run(id, { book: true }).path, id).toContain('led.020');
    const j = run('J3', {}).s, score = (card: object) => { const s = structuredClone(j); s.f['card'] = card; return guiltOf(s); }; for (const c of [{ coat: 'open' }, { book: 'less' }, { lane: 'heard' }]) expect(score(c)).toBe(score({}) - 1); expect(score({ book: 'even' })).toBe(score({}));
  });
  it('沒有抽到，走過的每一格都是原本的', () => { for (const id of CH) expect(run(id, {}).path.filter((x) => /^(mix|ref|vid|rvid|lab|led|alley)\.0(?!00|01)|x$/.test(x))).toEqual([]); });
  it('阮氏秋在螢幕裡：人不在場，選過的旗標一樣', () => {
    for (const id of CH) { const a = run(id, {}), b = run(id, { ruan: true }); expect(b.steps.every((x) => !x.game.state.view.seats.witness_ruan)).toBe(true); expect(b.steps.some((x) => x.game.state.view.screen === 'video')).toBe(true); expect(b.steps.at(-1)!.game.state.view.screen).toBe(a.steps.at(-1)!.game.state.view.screen); const { card, ...rest } = b.s.f; expect(Object.keys((card ?? {}) as object)).toEqual(id === 'C2' ? ['v'] : []); expect(rest).toEqual({ ...a.s.f, deck: { ruan: true } }); }
  });
  it('高啟仁拒絕回答：後面不會再說他去買菸', () => { for (const id of CH) { const r = run(id, { gao: true }); expect((r.s.f['card'] as { gao: string }).gao).toBe('silent'); expect(words(r)).toContain('不回答'); expect(words(r)).not.toContain('買菸'); } });
  it('蔡萬壽：問得好就說清楚，證據分數不變；問不好少一分', () => {
    for (const id of ['J3', 'K3', 'A5', 'D5', 'S5', 'N2']) expect((run(id, { cai: true }).s.f['card'] as { cai: string }).cai).toBe(id === 'D5' || id === 'S5' ? 'blur' : 'clear');
    const j = run('J3', {}).s, score = (card: object) => { const s = structuredClone(j); s.f['card'] = card; return guiltOf(s); }; expect(score({ cai: 'blur' })).toBe(score({}) - 1); expect(score({ gao: 'silent' })).toBe(score({}) + 1); expect(score({ cai: 'clear' })).toBe(score({}));
    const n = from('N4', {}); expect(guiltD(n)).toBe(4); n.f['card'] = { cai: 'blur', gao: 'silent' }; expect(guiltD(n)).toBe(4);
  });
  it('法官沒有傳高啟仁：改用備用的那一張，結局頁不會寫他拒絕回答', () => {
    for (const id of ['J3', 'K3']) { const s = from(id, { gao: true, cai: true, spare: 'lane' }); (s.f['j2'] as Record<string, unknown>)['gao'] = false; const steps = play(id, {}, s), e = endOf(steps); if (via(steps).some((x) => x.includes('.gao.010'))) continue; expect(via(steps)).toContain(id + '.alley.100'); expect(told(e.f)).toEqual([CARDS.cai, CARDS.lane]); }
  });
  it('拒絕回答、視訊、日期不清楚以後，後面的話跟著改（P16a 回報）', () => {
    const j = run('J3', { gao: true, ruan: true }); expect(words(j)).not.toMatch(/問得很清楚|推說忘了|他們都在法庭外面等/); expect(j.steps.filter((x) => x.node?.voice && x.node.who === 'witness_ruan').every((x) => x.game.state.view.screen === 'video')).toBe(true);
    for (const id of ['K3', 'A5', 'D5', 'S5', 'C2', 'N2']) expect(run(id, { ruan: true }).steps.filter((x) => x.node?.voice && x.node.who === 'witness_ruan').every((x) => x.game.state.view.screen === 'video'), id).toBe(true);
    const five = (id: string, card: object, o2 = 'x') => { const s = from(id, {}); s.f['card'] = card; Object.assign(s.f['j3'] as object, { o2 }); return play(id, {}, s).map((x) => x.node?.text ?? '').join('｜'); };
    for (const id of ['J5', 'K5']) { expect(five(id, { cai: 'blur' }), id).toContain('不敢保證'); expect(five(id, { cai: 'blur' }), id).not.toMatch(/說得(很|好)肯定/); expect(five(id, { gao: 'silent' }), id).not.toContain('都說忘了'); }
  });
  it('國民法官的筆記跟著不同；每一句只列一次', () => {
    expect(NOTES.gao.map(([id]) => id)).toEqual(['turn', 'bike', 'out', 'turn2', 'out2']); for (const k of ['car', 'ruan', 'cai'] as const) expect(NOTES[k]).toHaveLength(3);
    const two = run('N2', { gao: true }).s; const s3 = endOf(play('N3', {}, two)); expect(endOf(play('N4', {}, s3)).f['card']).toEqual({ gao: 'silent' }); expect((s3.f['n3'] as { trust: string }).trust).toBeTruthy();
  });
  it('結局頁列得出來；三張一起、兩張一起，隨機玩都走得完', () => {
    expect(told({ deck: { cai: true, gao: true }, card: { gao: 'silent' } })).toEqual([CARDS.cai, CARDS.gao]); expect(told({})).toEqual([]);
    for (const [i, id] of (['J4', 'K2'] as const).entries()) randomPlays(id, 120, [from(id, { coat: true, book: true, spare: 'lane' }), from(id, { book: true, lane: true }, 'C')], 777 + i);
    for (const [i, id] of CH.entries()) randomPlays(id, 160, [from(id, { coat: true, lane: true, spare: 'cai' }), from(id, { book: true, lane: true }, 'C'), from(id, { gao: true, lane: true }, 'B'), from(id, { cai: true, ruan: true }), from(id, { ruan: true, gao: true }, 'C'), from(id, { cai: true, gao: true }, 'B')], 20271 + i);
  });
});
