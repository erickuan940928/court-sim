// 檢察官線第三章（CASE C19）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, choose, next, start, visibleChoices, type Game } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';

function play(chapter: string, pick: Record<string, string> = {}, carry?: State) {
  const path: string[] = [];
  const left = { ...pick };
  let step = start(BOOK, chapter, { random: () => 0, ...(carry && { carry }) });
  while (step.node) {
    const { node } = step;
    path.push(node.id);
    const open = node.choices && visibleChoices(node, step.game.state);
    const want = left[node.id];
    delete left[node.id];   // 回到同一格時，第二次照預設選
    step = open ? choose(BOOK, step.game, want ?? (open.find((c) => c.verdict === 'ok') ?? open[0]!).id) : next(BOOK, step.game);
  }
  return { path, game: step.game, a3: step.game.state.f['a3'] as Record<string, unknown> };
}
const bad = (g: Game) => g.state.choices.filter((c) => c.verdict === 'flaw' || c.verdict === 'illegal').length;
const codes = (pick: Record<string, string>) => play('A3', pick).game.state.errors.map((e) => e.code);

describe('檢察官線第三章', () => {
  it('全對：沒有瑕疵，起訴時人還在押', () => {
    const { game, a3, path } = play('A3');
    expect(bad(game)).toBe(0); expect(game.state.detention).toBe('detained');
    expect(a3).toMatchObject({ line: 'redo', note: 'both', gao: 'call', told: true, file: 'all', money: 'full', psych: 'do', press: 'none', kin: 'honest', times: 'table', decide: 'charge' });
    expect(path).toContain('A3.gao.180'); expect(path).not.toContain('A3.line.080'); expect(path.at(-1)).toBe('A3.charge.030');
  });
  it('三章接起來：第一章沒有記鞋印，就沒有東西可以比對', () => {
    const one = play('A1');
    const shoe = Object.values(BOOK.stories.find((s) => s.chapter.id === 'A1')!.nodes).flatMap((n) => (n.choices ?? []).map((c) => [n.id, c] as const)).find(([, c]) => JSON.stringify(c.set ?? []).includes('"f.a1.shoe","skip"'))!;
    const run = play('A3', {}, play('A2', {}, play('A1', { [shoe[0]]: shoe[1].id }).game.state).game.state);
    expect(run.path).toContain('A3.gao.190'); expect(run.path).not.toContain('A3.gao.180');
    expect(chapterAfter(BOOK, play('A2', {}, one.game.state).game)?.chapter.id).toBe('A3');
  });
  it('不起訴：放人、再議、高檢署命令起訴，再接到第四章', () => {
    const { game, path } = play('A3', { 'A3.decide.030': 'drop' });
    expect(game.state.detention).toBe('released'); expect(path).toEqual(expect.arrayContaining(['A3.drop.040', 'A3.drop.070'])); expect(path.at(-1)).toBe('A3.charge.030'); expect(path).not.toContain('A3.charge.010');
    expect(game.state.f['a3']).toMatchObject({ decide: 'drop', ordered: true }); expect(chapterAfter(BOOK, game)?.chapter.id).toBe('A4');
    expect(play('A3', { 'A3.decide.030': 'drop', 'A3.drop.010': 'hold' }).game.state.detention).toBe('released');
  });
  it('寫成強盜殺人，會改回殺人罪；再等等只能選一次', () => {
    expect(play('A3', { 'A3.decide.030': 'rob' }).a3['decide']).toBe('charge');
    const { path, game } = play('A3', { 'A3.decide.030': 'wait' });
    expect(path.filter((x) => x === 'A3.decide.030')).toHaveLength(2);
    expect(visibleChoices(BOOK.node('A3.decide.030'), game.state).map((c) => c.id)).toEqual(['charge', 'drop', 'rob']);
  });
  it('不查高啟仁，延長羈押時辯護人和法官都會提', () => {
    const { path } = play('A3', { 'A3.gao.010': 'skip' });
    expect(path).toContain('A3.more.115'); expect(path).not.toContain('A3.gao.100');
    expect(play('A3', { 'A3.gao.010': 'grab' }).path).toEqual(expect.arrayContaining(['A3.gao.030', 'A3.gao.100']));
  });
  it('違法的兩個選項各記一個錯誤', () => {
    expect(codes({ 'A3.line.100': 'fake' })).toEqual(['ERR_FALSE_RECORD']); expect(codes({ 'A3.press.010': 'tell' })).toEqual(['ERR_LEAK']);
  });
  it('不做鑑定，就沒有鑑定報告', () => expect(play('A3', { 'A3.psych.010': 'no' }).path).not.toContain('A3.report.010'));
});
