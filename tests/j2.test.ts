import { describe, expect, it } from 'vitest';
import { person } from '../src/content/people.ts';
import { nodes } from '../src/content/j2.ts';
import { BOOK } from '../src/content/story.ts';
import { choose, docKey, docMark, next, rolesIn, start, visibleDocs, walkTo, type Step } from '../src/engine/engine.ts';
import { Saves, type Box } from '../src/engine/save.ts';
import { pickCards } from '../src/rules/cards.ts';
import { mix } from '../src/rules/mix.ts';

const story = BOOK.story('J2');
/** seed 是 0；沒寫到的格都選劇本裡的第一個選項。代號省略 J2. */
function play(picks: Record<string, string> = {}): Step[] {
  const out = [start(BOOK, 'J2', { random: () => 0 })];
  while (out.at(-1)!.node) {
    const { node, game } = out.at(-1)!;
    out.push(node!.choices ? choose(BOOK, game, picks[node!.id.slice(3)] ?? node!.choices[0]!.id) : next(BOOK, game));
  }
  return out;
}
const last = (steps: Step[]) => steps.at(-1)!.game;
const drop = { 'route.130': 'drop' };

describe('第二章的固定路線', () => {
  const routes: [string, Record<string, string>, string[], string[], string, string | undefined, string[]][] = [
    ['全部選第一個', {}, ['route.220', 'rule.160'], [], 'citizen', undefined, []],
    ['三位法官審理', drop, ['route.700', 'fin.300'], ['rule.160'], 'ordinary', 'upheld', []],
    ['漏寫審酌的事', { ...drop, 'route.300': 'unfair', 'route.310': 'short' }, ['route.415'], [], 'ordinary', 'upheld', []],
    ['沒聽意見就准許', { ...drop, 'route.040': 'now' }, ['route.430'], [], 'citizen', 'revoked', ['ERR_NO_HEARING']],
    ['以為他認罪', { ...drop, 'route.300': 'admit' }, ['route.440'], [], 'citizen', 'revoked', ['ERR_WRONG_GROUND']],
    ['只寫新聞很多', { ...drop, 'route.300': 'media' }, ['route.450'], [], 'citizen', 'revoked', []],
    ['裁定書寫錯', { 'route.210': 'appeal' }, ['route.230'], [], 'citizen', 'late', []],
    ['關門、駁回參與', { 'hear.020': 'shut', 'join.040': 'deny' }, ['ev.006', 'ev.010', 'fin.006'], [], 'citizen', undefined, []],
    ['證據能錯的都錯', { 'open.040': 'peek', 'rule.110': 'weigh', 'rule.120': 'flat', 'rule.140': 'both', 'rule.150': 'paper', 'rule.180': 'deny', 'rule.190': 'deny' },
      ['hear.115', 'fin.012', 'fin.022'], [], 'citizen', undefined, ['ERR_PREJUDGE', 'ERR_CONFESSION', 'ERR_BALANCING', 'ERR_HEARSAY', 'ERR_EXPERT_PAPER', 'ERR_NOT_INVESTIGATED']],
  ];
  it.each(routes)('%s', (_, picks, via, never, route, high, errors) => {
    const steps = play(picks);
    const entered = steps.flatMap((s) => s.entered);
    const { state } = last(steps);
    expect(entered).toEqual(expect.arrayContaining(via.map((x) => `J2.${x}`)));
    for (const x of never) expect(entered).not.toContain(`J2.${x}`);
    expect(state.route).toBe(route);
    expect((state.f.j2 as Record<string, unknown>).high).toBe(high);
    expect(state.errors.map((e) => e.code)).toEqual(errors);
    for (const e of Object.values(state.ev)) expect(typeof e.admitted).toBe('boolean');
  });
  it('每一格都找得到路', () => { for (const n of nodes) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); });
});

describe('第二章的人', () => {
  const crowd = (s: Step) => Object.keys(s.game.state.view.posture).filter((r) => r.startsWith('citizen_')).length;
  it('便服法官的名牌和穿法袍時一樣', () => {
    for (const id of ['judge_a', 'judge_b'] as const) expect(person(`${id}_plain`)).toEqual(person(id));
  });
  it('公開有六個旁聽人；不公開之後都沒有；最後一格是空的法庭', () => {
    const inCourt = (steps: Step[]) => steps.filter((s) => s.node && s.game.state.view.scene === 'court' && Object.keys(s.game.state.view.seats).length);
    expect(new Set(inCourt(play()).map(crowd))).toEqual(new Set([6]));
    const shut = inCourt(play({ 'hear.020': 'shut' }));
    expect(shut.slice(shut.findIndex((s) => crowd(s) === 0)).map(crowd).every((n) => n === 0)).toBe(true);
    expect(crowd(shut.at(-1)!)).toBe(0);
    const end = play().at(-2)!.game.state.view;
    expect([end.scene, end.seats, end.posture]).toEqual(['court', {}, {}]);
  });
  it('辦公室穿便服、法庭穿法袍', () => {
    for (const s of play()) {
      const { scene, seats } = s.game.state.view;
      for (const id of Object.keys(seats)) if (id.startsWith('judge_')) expect(id.endsWith('_plain'), s.node?.id).toBe(scene === 'office');
    }
  });
  it('旁聽人算進要載入的人', () => {
    expect(rolesIn(story)).toEqual(expect.arrayContaining(['citizen_1', 'citizen_6', 'judge_a_plain', 'judge_b_plain', 'police_jiang']));
  });
});

describe('證據清單', () => {
  it('E5 排除之後，全部審完才有紅框註記，而且算新的一份', () => {
    const steps = play();
    const mark = (s: Step) => { const d = visibleDocs(story, s.game.state).find((x) => /^E5/.test(x.title)); return d && docMark(d, s.game.state); };
    const i = steps.findIndex((s) => s.entered.includes('J2.rule.220'));
    expect(mark(steps[i - 1]!)).toBeUndefined();
    expect(mark(steps[i]!)).toBe('不得於審判期日主張或調查');
    const d = story.docs.find((x) => /^E5/.test(x.title))!;
    expect(docKey(d, steps[i]!.game.state)).not.toBe(docKey(d, steps[i - 1]!.game.state));
    expect(mark(play({ 'rule.110': 'weigh' }).at(-1)!)).not.toBe('不得於審判期日主張或調查');
  });
  it('權衡因素至少三項', () => {
    const w = nodes.find((n) => n.id === 'J2.rule.130')!.widget!;
    if (w.kind !== 'cards') throw new Error();
    const pick = (...on: string[]) => pickCards(w.rules, new Set(on), () => false);
    expect([pick('degree', 'intent'), pick('degree', 'intent', 'harm'), pick('degree', 'intent', 'harm', 'media'), pick()]).toEqual(['few', 'enough', 'stray', 'few']);
  });
  it('勾了什麼記在選擇裡', () => {
    const step = play().find((s) => s.node?.id === 'J2.fin.100')!;
    const { game } = choose(BOOK, step.game, 'right', [{ log: '你列為「爭點」的：三件。' }]);
    expect(game.state.choices.at(-1)!.note).toBe('你列為「爭點」的：三件。');
    expect(game.log.some((l) => l.text === '你列為「爭點」的：三件。')).toBe(true);
    expect('note' in game.state.choices[0]!).toBe(false);
  });
});

describe('選項的順序', () => {
  const list = ['a', 'b', 'c'].map((id) => ({ id }));
  const order = (seed: number, node = 'J2.open.040') => mix(list, seed, node).map((x) => x.id).join('');
  it('同一個 seed、同一格，每次都一樣；0 照劇本', () => {
    expect(order(0)).toBe('abc');
    expect(order(12345)).toBe(order(12345));
    expect(new Set(nodes.filter((n) => n.choices).map((n) => order(12345, n.id))).size).toBeGreaterThan(3);
  });
  it('三個選項排在第一位的機會差不多', () => {
    for (const n of nodes.filter((x) => x.choices?.length === 3)) {
      const first = new Map<string, number>();
      for (let i = 1; i <= 2000; i++) { const id = mix(n.choices!, Math.imul(i, 2654435761) >>> 0, n.id)[0]!.id; first.set(id, (first.get(id) ?? 0) + 1); }
      for (const c of n.choices!) {
        const rate = (first.get(c.id) ?? 0) / 2000;
        expect(rate, `${n.id} ${c.id}`).toBeGreaterThanOrEqual(0.28);
        expect(rate, `${n.id} ${c.id}`).toBeLessThanOrEqual(0.39);
      }
    }
  });
  it('每次開始都重抽；P4 的舊存檔當成 0，可以繼續', () => {
    const data = new Map<string, string>();
    const box: Box = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
    const saves = new Saves(() => box, BOOK);
    for (const id of ['demo', 'J1', 'J2']) expect(new Set([1, 2, 3, 4].map(() => saves.begin(id).game.state.seed)).size, id).toBe(4);
    const { game } = start(BOOK, 'J1');
    const old = structuredClone(game) as unknown as { state: { seed?: number } };
    delete old.state.seed;
    data.set('court-sim.save', JSON.stringify({ version: 2, game: old }));
    expect(saves.load().ok?.state.seed).toBe(0);
  });
});
