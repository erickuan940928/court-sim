// 聲音跟著畫面上發生的事（SCENES S9）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { next, choose, start, visibleChoices, type Step } from '../src/engine/engine.ts';
import { play } from './routes.ts';
import { noises, type Noise } from '../src/ui/sound-cues.ts';

/** 把一章走完，每一步都記下前後的畫面和聲音 */
function walk(chapter: string) {
  const list: { id: string; step: Step; before: Step['game']['state']['view']; out: Noise[] }[] = [];
  let step = start(BOOK, chapter, { random: () => 0.3 });
  for (let i = 0; i < 400 && step.node; i++) {
    const before = step.game.state.view, { node } = step;
    const c = node.choices && visibleChoices(node, step.game.state);
    step = c ? choose(BOOK, step.game, (c.find((x) => x.verdict === 'ok') ?? c[0]!).id) : next(BOOK, step.game);
    if (step.node) list.push({ id: step.node.id, step, before, out: noises(before, step) });
  }
  return list;
}
const all = BOOK.stories.flatMap((s) => walk(s.chapter.id));
const has = (o: Noise[], id: Noise['id']) => o.some((n) => n.id === id);

describe('聲音', () => {
  it('敲幾下就有幾聲，落下的時間和動畫一樣', () => {
    for (const { step, out } of all) {
      const n = step.cues.reduce((k, c) => k + ('gavel' in c ? c.gavel : 0), 0);
      expect(out.filter((x) => x.id === 'gavel').map((x) => +(x.at - (step.fade ? 0.3 : 0)).toFixed(2))).toEqual(Array.from({ length: n }, (_, i) => +(0.4 + i * 0.5).toFixed(2)));
    }
    expect(all.some((x) => has(x.out, 'gavel'))).toBe(true);
  });
  it('全體起立、坐下有椅子聲；有人進出才有腳步聲', () => {
    for (const { step, out } of all) {
      expect(has(out, 'chairs')).toBe(step.cues.some((c) => 'all' in c));
      expect(has(out, 'steps')).toBe(step.cues.some((c) => 'enter' in c || 'exit' in c));
    }
  });
  it('減少動態時不變黑，槌聲不用多等', () => {
    const x = all.find((y) => y.step.fade && has(y.out, 'gavel'))!;
    expect(noises(x.before, x.step, true).find((n) => n.id === 'gavel')!.at).toBeCloseTo(0.4);
  });
  it('換場時桌上本來就有的東西不出聲', () => { for (const { step, out } of all) if (step.fade) for (const id of ['paper', 'put', 'cuffs'] as const) expect(has(out, id)).toBe(false); });
  it('每一種聲音都用得到，沒有東西發生就安靜', () => {
    for (const id of ['gavel', 'chairs', 'steps', 'open', 'close', 'paper', 'put'] as const) expect(all.some((x) => has(x.out, id)), id).toBe(true);
    const quiet = all.filter((x) => !x.step.cues.length && !x.step.node!.stage);
    expect(quiet.length).toBeGreaterThan(50); for (const x of quiet) expect(x.out).toEqual([]);
  });
  it('槍聲只在「一聲槍響。」那一格響一次，和字幕同時', () => {
    const steps = play('A6', { 'pen.020': 'death', 'exec.070': 'go' });
    const hits = steps.flatMap((step, i) => i ? noises(steps[i - 1]!.game.state.view, step).filter((n) => n.id === 'shot').map((n) => [step.node?.text, n.at] as const) : []);
    expect(hits).toEqual([['一聲槍響。', 0.15]]);
  });
});
