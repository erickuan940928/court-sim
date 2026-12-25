import { describe, expect, it } from 'vitest';
import { chapter, nodes } from '../src/content/j1.ts';
import { person } from '../src/content/people.ts';
import { BOOK } from '../src/content/story.ts';
import { Book, choose, docBody, markSeen, moves, newestDoc, next, start, unread, visibleDocs, walkTo, type Step } from '../src/engine/engine.ts';
import { Saves, type Box } from '../src/engine/save.ts';
import { test as holds } from '../src/engine/state.ts';
import type { Widget } from '../src/engine/types.ts';
import { pickCards } from '../src/rules/cards.ts';
import { countClock } from '../src/rules/clock.ts';
import { CUSTODY_HOURS } from '../src/rules/law-constants.ts';

const story = BOOK.story('J1');
/** 沒寫到的格都選第一個選項；寫了好幾個就依序用 */
function play(picks: Record<string, string[]> = {}): Step[] {
  const left = structuredClone(picks);
  const out = [start(BOOK, 'J1', { random: () => 0 })];
  while (out.at(-1)!.node) {
    const { node, game } = out.at(-1)!;
    out.push(node!.choices ? choose(BOOK, game, left[node!.id]?.shift() ?? node!.choices[0]!.id) : next(BOOK, game));
  }
  return out;
}
const j1 = (s: Step) => s.game.state.f.j1 as Record<string, unknown>;
const passed = (steps: Step[]) => steps.flatMap((s) => s.entered);

describe('二十四小時', () => {
  const { rows } = nodes.find((n) => n.id === 'J1.clock.100')!.widget as Extract<Widget, { kind: 'clock' }>;
  const right = rows.flatMap((r, i) => (r.off ? [i] : []));
  const run = (off: number[]) => countClock(rows, new Set(off), CUSTODY_HOURS);
  const find = (text: string) => rows.findIndex((r) => r.text.includes(text));
  it('全程 1570 分、扣 210 分、計入 1360 分', () => expect(run(right)).toEqual({ total: 1570, cut: 210, counted: 1360, late: false, result: 'right' }));
  it('漏扣律師接見與送醫是 1450 分，判定逾時', () => {
    const off = right.filter((i) => i !== find('律師接見') && i !== find('送醫'));
    expect(run(off)).toMatchObject({ counted: 1450, late: true, result: 'late' });
  });
  it('多扣、漏扣、什麼都沒標', () => {
    expect(run([...right, find('警方就開始詢問')])).toMatchObject({ counted: 1315, result: 'over' });
    expect(run(right.filter((i) => i !== find('送醫')))).toMatchObject({ counted: 1400, late: false, result: 'under' });
    expect(run([])).toMatchObject({ cut: 0, counted: 1570, late: true, result: 'late' });
  });
  it('剛好二十四小時不算逾時', () => {
    const day = [{ from: '2026-10-17 20:00', to: '2026-10-18 20:00', text: '', off: false }];
    expect(countClock(day, new Set(), 24).late).toBe(false);
  });
});

describe('勾選', () => {
  const cards = (id: string) => nodes.find((n) => n.id === id)!.widget as Extract<Widget, { kind: 'cards' }>;
  it('權利告知：全勾才對，漏了或多勾據實陳述都不對', () => {
    const { rules } = cards('J1.hear.010');
    const pick = (...on: string[]) => pickCards(rules, new Set(on), () => false);
    expect(pick('crime', 'silent', 'counsel', 'evidence')).toBe('all');
    expect(pick('crime', 'silent', 'counsel')).toBe('missing');
    expect(pick('crime', 'silent', 'truth', 'counsel', 'evidence')).toBe('extra');
    expect(pick()).toBe('missing');
  });
  it('引用蔡萬壽的筆錄：禁止辯護人獲知才算錯', () => {
    const { rules, cards: list } = cards('J1.rule.030');
    const cai = list.find((c) => c.text.includes('蔡萬壽'))!.id;
    const rest = play().at(-1)!.game.state;
    const pick = (sealed: boolean) => {
      const s = structuredClone(rest);
      (s.f.j1 as Record<string, unknown>).sealed = sealed;
      return pickCards(rules, new Set([cai]), (c) => holds(c, s));
    };
    expect(pick(true)).toBe('secret');
    expect(pick(false)).not.toBe('secret');
    const openId = nodes.find((n) => n.id === 'J1.seal.020')!.choices![1]!.id;
    const at = play({ 'J1.seal.020': [openId] }).find((s) => s.node?.id === 'J1.rule.030')!;
    expect(j1(at).sealed).toBe(false);
    expect(moves(at.node!, at.game.state)).not.toContain('secret');
  });
});

describe('固定路線', () => {
  const routes: [string, Record<string, string[]>, string[], number, number, string[]][] = [
    ['全對', {}, ['J1.high.200'], 0, 1, []],
    ['具保兩次', { 'J1.rule.010': ['bail', 'bail'] }, ['J1.high.160', 'J1.again.020', 'J1.high.300'], 1, 2, []],
    ['理由不備，第二次改正', { 'J1.rule.020': ['crime', 'facts'] }, ['J1.high.130', 'J1.high.200'], 1, 2, ['ERR_DETENTION_REASON']],
    ['引用密卷，第二次改正', { 'J1.rule.030': ['secret', 'clean'] }, ['J1.high.120', 'J1.high.200'], 1, 2, ['ERR_SECRET_EVIDENCE']],
    ['認定逾時兩次', { 'J1.clock.100': ['late', 'late'] }, ['J1.clock.430', 'J1.clock.460', 'J1.prep.006'], 2, 1, ['ERR_CLOCK', 'ERR_CLOCK']],
    ['深夜硬問', { 'J1.night.050': ['tonight'] }, ['J1.night.090', 'J1.prep.005'], 1, 1, ['ERR_LATE_NIGHT']],
  ];
  it.each(routes)('%s', (_, picks, via, n, round, errors) => {
    const steps = play(picks);
    expect(passed(steps)).toEqual(expect.arrayContaining(via));
    expect(j1(steps.at(-1)!)).toMatchObject({ n, round });
    expect(steps.at(-1)!.game.state.errors.map((e) => e.code)).toEqual(errors);
  });
  it('重做過的步驟，記下的日期不同', () => {
    const made = play({ 'J1.rule.020': ['crime', 'facts'] }).at(-1)!.game.state.choices.filter((c) => c.node === 'J1.rule.020');
    expect(made).toHaveLength(2);
    expect(made[0]!.step).toBe(made[1]!.step);
    expect(made[0]!.date).not.toBe(made[1]!.date);
  });
});

describe('第一章的人和場景', () => {
  it('辦公室的人都站著；審查庭說話的人會起立', () => {
    for (const s of play()) {
      const { view } = s.game.state;
      if (view.scene === 'office') for (const role of Object.keys(view.seats)) expect(view.posture[role as 'clerk'], s.node?.id).toBe('stand');
      else if (s.node?.who === 'defender' || s.node?.who === 'prosecutor_inv') expect(view.posture[s.node.who], s.node.id).toBe('stand');
      expect(view.seats.judge_warrant).toBeUndefined();
    }
  });
  it('姓名與職稱', () => {
    expect(person('judge_warrant', true)).toEqual({ plate: '法官', title: '你', record: '法官', judge: true });
    expect(person('clerk_plain')).toEqual(person('clerk'));
    expect(person('police_jiang', false, chapter.titles)).toMatchObject({ title: '偵查佐', record: '偵查佐江子睿' });
  });
  it('每一格都找得到路', () => { for (const n of nodes) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); });
});

describe('案卷', () => {
  it('新文件標示、看過就不再標；內容變了又是新的', () => {
    const steps = play({ 'J1.rule.020': ['crime', 'facts'] });
    const first = structuredClone(steps[0]!.game);
    for (const d of unread(story, first)) markSeen(first, d);
    expect(unread(story, first)).toEqual([]);
    const orders = steps.map((s) => s.game).filter((g) => visibleDocs(story, g.state).some((d) => d.id === 'j1.order'));
    const [a, b] = [structuredClone(orders[0]!), structuredClone(orders.at(-1)!)];
    expect(newestDoc(story, a)!.id).toBe('j1.order');
    markSeen(a, newestDoc(story, a)!);
    b.seen = a.seen;
    expect(unread(story, b).map((d) => d.id)).toContain('j1.order');
  });
  it('密卷有註記；選擇全部給辯護人看之後就沒有', () => {
    const node = nodes.find((n) => n.choices?.some((c) => c.set?.some((e) => e.set?.[0] === 'f.j1.sealed' && e.set[1] === false)))!;
    const open = node.choices!.find((c) => c.set?.some((e) => e.set?.[0] === 'f.j1.sealed' && e.set[1] === false))!;
    const sealed = visibleDocs(story, play().at(-1)!.game.state).find((d) => d.id === 'j1.sealed')!;
    expect(sealed.mark).toContain('限制閱覽');
    const ids = visibleDocs(story, play({ [node.id]: [open.id] }).at(-1)!.game.state).map((d) => d.id);
    expect(ids).toContain('j1.opened');
    expect(ids).not.toContain('j1.sealed');
  });
  it('沒有空白的文件', () => { for (const s of play()) for (const d of visibleDocs(story, s.game.state)) expect(docBody(d, s.game.state).length).toBeGreaterThan(0); });
});

describe('章節起點與結果', () => {
  const box = (): Box => {
    const data = new Map<string, string>();
    return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
  };
  it('示範和第一章每次都重新抽 truth', () => {
    const saves = new Saves(() => b, BOOK);
    const b = box();
    for (const id of ['demo', 'J1']) expect(new Set(Array.from({ length: 60 }, () => saves.begin(id).game.state.truth)).size, id).toBe(3);
  });
  it('第二章從第一章的結果開始；重玩用自己的起點；沒玩過前面就用預設狀態', () => {
    const second = { chapter: { ...chapter, id: 'J2', order: 2, after: 'J1', start: 'J2.a', cast: {}, init: [{ set: ['f.fresh', true] as [string, unknown] }] }, nodes: [{ id: 'J2.a', scene: 'office' as const, cam: 'desk' as const, step: 't', text: 't', next: 'END' }], docs: [] };
    const book = new Book([...BOOK.stories.filter((x) => x.chapter.order < 2), second]);
    const saves = new Saves(() => b, book);
    const b = box();
    expect(new Saves(box, book).begin('J2').game.state.f).toEqual({ fresh: true });
    const done = play().at(-1)!.game;
    done.state.truth = 'C';
    saves.saveResult(done);
    const first = saves.begin('J2', true).game;
    expect(first.state).toMatchObject({ truth: 'C', errors: [] });
    expect(first.state.f.j1).toEqual(done.state.f.j1);
    expect(first.docs).toEqual([]);
    saves.saveResult({ ...done, state: { ...done.state, truth: 'A' } });
    expect(saves.begin('J2').game.state.truth).toBe('C');
    expect(saves.begin('J2', true).game.state.truth).toBe('A');
  });
});
