// 固定路線共用（PHASES P6）：seed 用 0；沒指定的格選看得到的第一個 ok，沒有 ok 就選第一個
import { BOOK } from '../src/content/story.ts';
import { choose, moves, next, seeded, start, visibleChoices, type Step } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';

/** picks 的代號省略章名，值可以是依序的好幾個 */
export type Picks = Record<string, string | string[]>;
export function play(chapter: string, picks: Picks = {}, carry?: State): Step[] {
  const left = Object.fromEntries(Object.entries(picks).map(([k, v]) => [`${chapter}.${k}`, [v].flat()]));
  const out = [start(BOOK, chapter, { random: () => 0, ...(carry && { carry }) })];
  while (out.at(-1)!.node) {
    const { node, game } = out.at(-1)!;
    if (!node!.choices) { out.push(next(BOOK, game)); continue; }
    const open = moves(node!, game.state).map((id) => node!.choices!.find((c) => c.id === id)!).filter((c) => !c.hidden);
    out.push(choose(BOOK, game, left[node!.id]?.shift() ?? (open.find((c) => c.verdict === 'ok') ?? open[0]!).id));
  }
  for (const [id, rest] of Object.entries(left)) if (rest.length) throw new Error(`${id} 沒有用到：${rest.join()}`);
  return out;
}
export const endOf = (steps: Step[]): State => steps.at(-1)!.game.state;
export const via = (steps: Step[]): string[] => steps.flatMap((s) => s.entered);
/** 只算這一章新增的 */
export const mine = (steps: Step[]) => {
  const { state } = steps.at(-1)!.game;
  const { chapter } = steps[0]!.game;
  const own = (x: { node: string }) => x.node.startsWith(`${chapter}.`);
  const count = (v: string) => state.choices.filter((c) => own(c) && c.verdict === v).length;
  return { errors: state.errors.filter(own).map((e) => e.code), flaws: count('flaw') };
};

const DROP: Picks = { 'route.130': 'drop' };
export const three = () => endOf(play('J2', DROP));
export const citizen = () => endOf(play('J2'));
export const few = () => endOf(play('J2', { ...DROP, 'rule.110': 'weigh', 'rule.120': 'weighOut', 'rule.140': 'both', 'rule.150': 'paper', 'rule.170': 'none', 'rule.180': 'deny', 'rule.190': 'deny', 'rule.200': 'call' }));
export const NO_DOUBT: Picks = { 'cai.140': 'sustain', 'cai.220': 'sustain', 'gao.090': 'sustain', 'fin.020': 'd0601' };

/** 隨機玩 times 次，拆成幾份平行跑時各給不同的 seed；一半從 carries 接著玩。每次停下來都要看得到選項，都要走到 END */
export function randomPlays(chapter: string, times: number, carries: State[], seed: number) {
  const random = seeded(seed);
  for (let i = 0; i < times; i++) {
    const carry = i % 2 ? carries[Math.floor(random() * carries.length)] : undefined;
    let step = start(BOOK, chapter, { random, ...(carry && { carry }) });
    for (let n = 0; step.node; n++) {
      if (n > 1000) throw new Error(`${step.node.id} 走不完`);
      if (step.node.choices && !visibleChoices(step.node, step.game.state).length) throw new Error(`${step.node.id} 看不到選項`);
      const all = moves(step.node, step.game.state);
      const pick = all[Math.floor(random() * all.length)]!;
      step = pick === null ? next(BOOK, step.game) : choose(BOOK, step.game, pick);
    }
    if (step.game.node !== 'END') throw new Error('沒有走到 END');
  }
}
