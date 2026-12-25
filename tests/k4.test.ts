import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { resume } from '../src/engine/engine.ts';
import { Saves } from '../src/engine/save.ts';
import type { State } from '../src/engine/state.ts';
import { endOf, mine, play, via } from './routes.ts';

const f = (s: State, k: string) => s.f[k] as Record<string, unknown>;
type Steps = ReturnType<typeof play>;
const sitting = (steps: Steps, scene: string, seat: string) => new Set(steps.filter((s) => s.node && s.game.state.view.scene === scene && Object.values(s.game.state.view.seats).some((v) => v === 'citizen1' || v === 'meet1'))
  .map((s) => Object.entries(s.game.state.view.seats).find(([, v]) => v === seat)?.[0]));
/** 第五章玩完的狀態，再改幾個旗標 */
const from = (change: (s: State) => void) => { const s = endOf(play('K3', { 'hear.050': 'warn' })); change(s); return s; };

describe('第六章的固定路線', () => {
  it('全對', () => {
    const steps = play('K4');
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 });
    const end = endOf(steps);
    expect(f(end, 'k4').delib).toBe('now');
    expect(f(end, 'j4').final).toBe(true);
    expect((end as unknown as { notice: { lesser: boolean } }).notice.lesser).toBe(true);
  });
  it('沒問最後陳述', () => {
    const steps = play('K4', { 'step.200': ['family', 'sargue', 'close'] });
    expect(mine(steps).errors).toEqual(['ERR_NO_FINAL_STATEMENT']);
    expect(via(steps)).toContain('K4.close.015');
  });
  it('沒有鑑定人', () => {
    const passed = via(play('K4', {}, from((s) => { f(s, 'j2').fang = false; f(s, 'j2').qiu = false; })));
    expect(passed).toEqual(expect.arrayContaining(['K4.fang.900', 'K4.qiu.900']));
    expect(passed).not.toContain('K4.fang.400');
    expect(passed).not.toContain('K4.qiu.400');
  });
  it('3 號解任過：備位 2 號坐 3 號的位子，會議室也是', () => {
    const steps = play('K4', {}, from((s) => { f(s, 'k3').third = 'out'; }));
    expect(sitting(steps, 'courtCitizen', 'citizen3')).toEqual(new Set(['reserve_2']));
    expect(sitting(steps, 'courtCitizen', 'citizen5')).toEqual(new Set(['reserve_1']));
    expect(sitting(steps, 'briefing', 'meet3')).toEqual(new Set(['reserve_2']));
  });
});

it('國民法官提問時坐著舉手；存檔讀回來一樣', () => {
  let hands = 0;
  for (const { node, game } of play('K4')) {
    if (!node) continue;
    const { view } = game.state;
    for (const [who, what] of Object.entries(view.held)) if (what === 'oath' && /^(citizen|reserve)_/.test(who) && view.scene === 'courtCitizen') { hands++; expect(view.posture[who as keyof typeof view.posture], node.id).toBe('sit'); }
    const data = new Map<string, string>();
    const saves = new Saves(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }), BOOK);
    saves.save(game);
    expect(resume(BOOK, saves.load().ok!).game.state.view).toEqual(view);
  }
  expect(hands).toBeGreaterThanOrEqual(4);
});

it('從第一章走國民法官路線，一章接一章玩到第六章結束', () => {
  let carry: State | undefined;
  for (const id of ['J1', 'J2', 'K1', 'K2', 'K3', 'K4']) {
    const steps = play(id, {}, carry);
    expect(steps.at(-1)!.game.node, id).toBe('END');
    carry = endOf(steps);
    if (id === 'J2') expect(carry.route).toBe('citizen');
  }
});
