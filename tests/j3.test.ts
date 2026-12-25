import { describe, expect, it } from 'vitest';
import { nodes } from '../src/content/j3.ts';
import { person } from '../src/content/people.ts';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, start, visibleChoices, walkTo } from '../src/engine/engine.ts';
import { Saves, type Box } from '../src/engine/save.ts';
import type { State } from '../src/engine/state.ts';
import { citizen, endOf, few, mine, NO_DOUBT, play, three, via, type Picks } from './routes.ts';

const at = (list: string[]) => list.map((x) => `J3.${x}`);
const j3 = (s: State) => s.f.j3 as Record<string, unknown>;
const MESS: Picks = { 'open.130': 'who', 'step.100': ['evidenceEarly', 'rightsEarly', 'chargeEarly', 'whoEarly', 'ask', 'read', 'evidence'] };

describe('第三章的固定路線', () => {
  const FULL = ['noon.040', 'gao.100', 'fin.120'];
  const routes: [string, () => State, Picks, string[], string[], string[], number | null, string | undefined][] = [
    ['全部妥適', three, {}, FULL, [], [], 0, '0520'],
    ['換路線', citizen, {}, FULL, [], [], 0, '0520'],
    ['證人少', few, {}, ['open.045', 'cai.330', 'cai.340', 'fin.130'], ['noon.010', 'gao.010'], [], 0, undefined],
    ['順序全亂', three, MESS, ['open.150', 'step.290', 'step.280'], [], [], 6, undefined],
    ['沒有具結', three, { 'ruan.030': 'none', 'ruan.110': 'skip' }, ['ruan.042', 'noon.030', 'fin.135'], [], ['ERR_NO_OATH'], null, undefined],
    ['疑點問不出來', three, NO_DOUBT, ['cai.165', 'gao.148', 'fin.115', 'fin.125'], [], [], null, '0601'],
  ];
  it.each(routes)('%s', (_, from, picks, need, never, errors, flaws, day) => {
    const steps = play('J3', picks, from());
    expect(via(steps)).toEqual(expect.arrayContaining(at(need)));
    for (const x of at(never)) expect(via(steps)).not.toContain(x);
    expect(mine(steps).errors).toEqual(errors);
    if (flaws !== null) expect(mine(steps).flaws).toBe(flaws);
    expect(endOf(steps).route).toBe('ordinary');
    if (day) expect(j3(endOf(steps)).next).toBe(day);
  });
  it('每一格都找得到路', () => { for (const n of nodes) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); }, 60000);
});

describe('程序選單', () => {
  it('同一步的兩種寫法文字一樣，一次只看得到一種', () => {
    const menu = nodes.find((n) => n.id === 'J3.step.100')!;
    for (const s of [...play('J3', {}, three()), ...play('J3', MESS, three())].filter((x) => x.node === menu)) {
      const texts = visibleChoices(menu, s.game.state).map((c) => c.text);
      expect(new Set(texts).size).toBe(texts.length);
      expect(texts.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('只給某條路線的章節', () => {
  const end = (carry: State) => ({ ...play('J2').at(-1)!.game, state: carry });
  it('國民法官：先說明，按鈕寫改由三位法官；三位法官：照常', () => {
    const { path } = BOOK.story('J3').chapter;
    expect(chapterAfter(BOOK, end(citizen()))).toMatchObject({ chapter: { id: 'J3' }, note: path!.note, go: '改由三位法官審理，進第三章' });
    const normal = chapterAfter(BOOK, end(three()))!;
    expect([normal.go, normal.note]).toEqual(['下一章：第三章　審判：證人', undefined]);
    const last = play('J4').at(-1)!;
    expect(chapterAfter(BOOK, last.game)?.go).toBe('下一章：第五章　評議與判決');
    expect(chapterAfter(BOOK, play('J5', {}, last.game.state).at(-1)!.game)).toBeUndefined();
  });
  it('改用三位法官時，保留第二章的其他決定，而且存進章節起點', () => {
    const data = new Map<string, string>();
    const box: Box = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
    const saves = new Saves(() => box, BOOK);
    const before = play('J2', { 'rule.190': 'deny' }).at(-1)!.game;
    saves.saveResult(before);
    const { state } = saves.begin('J3', true).game;
    expect([before.state.route, state.route]).toEqual(['citizen', 'ordinary']);
    expect(state.f.j2).toEqual(before.state.f.j2);
    expect(state.ev).toEqual(before.state.ev);
    expect(saves.loadStart('J3').ok?.state.route).toBe('ordinary');
  });
  it('第一格只有 set 和 branch 也能開始', () => expect(start(BOOK, 'J4', { random: () => 0 }).node?.id).toBe('J4.open.020'));
});

describe('證人', () => {
  it('母語原句不進紀錄；問完兩個人一起離場', () => {
    const steps = play('J3', {}, three());
    const said = nodes.filter((n) => n.native);
    expect(said.length).toBeGreaterThan(5);
    const log = steps.at(-1)!.game.log.map((l) => l.text);
    for (const n of said) { expect(n.text).toBeTruthy(); expect(log).not.toContain(n.native); }
    const here = (id: string) => steps.find((s) => s.entered.includes(id))!.game.state.view.seats;
    expect(here('J3.ruan.010')).toMatchObject({ witness_ruan: 'witness', interp_vi: 'specialInterpreter' });
    expect(Object.keys(here('J3.ruan.340'))).not.toEqual(expect.arrayContaining(['witness_ruan']));
    expect(here('J3.ruan.340').interp_vi).toBeUndefined();
    expect(person('witness_ruan').title).toBe('證人');
  });
});
