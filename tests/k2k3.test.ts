import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { resume, start } from '../src/engine/engine.ts';
import { Saves } from '../src/engine/save.ts';
import type { State } from '../src/engine/state.ts';
import { endOf, mine, play, via } from './routes.ts';

const f = (s: State, k: string) => s.f[k] as Record<string, unknown>;
type Steps = ReturnType<typeof play>;
/** 在國民法官法庭裡的每一格，某個位子坐著誰 */
const sitting = (steps: Steps, seat: string, pick: (id: string) => boolean = () => true) => steps.filter((s) => s.node && pick(s.node.id) && s.game.state.view.scene === 'courtCitizen')
  .map((s) => Object.entries(s.game.state.view.seats).find(([, v]) => v === seat)?.[0]);

describe('第四章的固定路線', () => {
  it('全對', () => {
    const steps = play('K2');
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 });
    expect(f(endOf(steps), 'k2').say).toBe('stop');
    expect(endOf(steps).ev.E12!.investigated).toBe(true);
  });
  it('兩件違法', () => {
    const steps = play('K2', { 'say.030': 'skip', 'ev.145': 'skip' });
    expect(mine(steps).errors.sort()).toEqual(['ERR_EXCLUDED_MENTION', 'ERR_NOT_INVESTIGATED']);
    expect(via(steps)).toEqual(expect.arrayContaining(['K2.say.048', 'K2.ev.148']));
    expect(endOf(steps).ev.E12!.investigated).not.toBe(true);
  });
});

describe('第五章的固定路線', () => {
  const NOON = (id: string) => id.startsWith('K3.gao.');
  it('全對：5 號換成備位 1 號，3 號留下', () => {
    const steps = play('K3', { 'hear.050': 'warn' });
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 });
    expect(f(endOf(steps), 'k3')).toMatchObject({ five: 'replaced', third: 'warn' });
    expect(sitting(steps, 'citizen5').at(-1)).toBe('reserve_1');
    expect(sitting(steps, 'citizen3').at(-1)).toBe('citizen_3');
  });
  it('缺額又解任：上午 5 號的位子是空的，下午兩個位子都換人', () => {
    const steps = play('K3', { 'open.030': 'short', 'hear.050': 'out' });
    expect(mine(steps).errors).toEqual(['ERR_CITIZEN_SHORTAGE']);
    expect(new Set(sitting(steps, 'citizen5', (id) => /^K3\.(ruan|cai)\./.test(id)))).toEqual(new Set([undefined]));
    expect(new Set(sitting(steps, 'citizen5', NOON))).toEqual(new Set(['reserve_1']));
    expect(new Set(sitting(steps, 'citizen3', NOON))).toEqual(new Set(['reserve_2']));
  });
  it('沒有傳高啟仁', () => {
    const init = endOf(play('K2'));
    f(init, 'j2').gao = false;
    const steps = play('K3', {}, init);
    expect(via(steps)).not.toContain('K3.gao.010');
    expect(steps.at(-1)!.game.node).toBe('END');
  });
});

describe('兩章共用', () => {
  const all = [play('K2'), play('K3', { 'hear.050': 'out' })];
  it('國民法官在法檯上說話、舉手都坐著，全體起立時照樣站', () => {
    let spoke = 0;
    for (const { node, game } of all.flat()) {
      const { view } = game.state;
      if (view.scene !== 'courtCitizen' || !node?.who || !/^(citizen|reserve)\d$/.test(view.seats[node.who] ?? '') || node.stage?.some((c) => 'all' in c)) continue;
      spoke++;
      expect(view.posture[node.who], node.id).toBe('sit');
    }
    expect(spoke).toBeGreaterThan(3);
    const up = all[0]!.find((s) => s.node?.id === 'K2.open.100')!.game.state.view;
    for (const who of ['citizen_1', 'citizen_6', 'reserve_1', 'reserve_2'] as const) expect(up.posture[who]).toBe('stand');
  });
  it('沈柏舟進來時戴著手銬；28 號在旁聽席舉起手機，制止後放下', () => {
    expect(all[0]!.find((s) => s.node?.id === 'K2.open.120')!.game.state.view.held.defendant).toBe('cuffs');
    const phone = all[1]!.map((s) => s.game.state.view.held.candidate_28);
    expect(phone).toContain('phone');
    expect(phone.at(-1)).toBeUndefined();
  });
  it('沿用的格沒有指回 J3、J4，全部的編號不重複', () => {
    const ids = BOOK.stories.flatMap((s) => s.nodes.map((n) => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['K2', 'K3', 'K4', 'K5']) for (const n of BOOK.story(id).nodes) {
      expect(n.id.startsWith(`${id}.`), n.id).toBe(true);
      expect(JSON.stringify([n.next, n.choices?.map((c) => c.next), n.branch]), n.id).not.toMatch(/"J\d\./);
    }
  });
  it('存檔讀回來一樣', () => {
    for (const step of all.flat().filter((s) => s.node)) {
      const data = new Map<string, string>();
      const saves = new Saves(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }), BOOK);
      saves.save(step.game);
      expect(resume(BOOK, saves.load().ok!).game.state.view).toEqual(step.game.state.view);
    }
  });
  it('直接進來都是國民法官路線', () => { for (const id of ['K2', 'K3', 'K4', 'K5']) expect(start(BOOK, id).game.state.route).toBe('citizen'); });
});
