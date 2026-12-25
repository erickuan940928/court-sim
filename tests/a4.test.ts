// 檢察官線第四章（CASE C20）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { choose, next, start, visibleChoices, type Game } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';

function play(chapter: string, pick: Record<string, string> = {}, carry?: State) {
  const path: string[] = [];
  let step = start(BOOK, chapter, { random: () => 0, ...(carry && { carry }) });
  while (step.node) {
    const { node } = step;
    path.push(node.id);
    const open = node.choices && visibleChoices(node, step.game.state);
    step = open ? choose(BOOK, step.game, pick[node.id] ?? (open.find((c) => c.verdict === 'ok') ?? open[0]!).id) : next(BOOK, step.game);
  }
  return { path, game: step.game, a4: step.game.state.f['a4'] as Record<string, unknown> };
}
const bad = (g: Game) => g.state.choices.filter((c) => c.verdict === 'flaw' || c.verdict === 'illegal').length;
const admitted = (g: Game) => Object.fromEntries(Object.entries(g.state.ev).map(([k, v]) => [k, v.admitted]));
/** 從第一章接下來 */
const from = (one: Record<string, string> = {}, three: Record<string, string> = {}) => play('A3', three, play('A2', {}, play('A1', one).game.state).game.state).game.state;

describe('檢察官線第四章', () => {
  it('全對：沒有瑕疵，警詢筆錄不能用，其他可以', () => {
    const { game, a4, path } = play('A4');
    expect(bad(game)).toBe(0); expect(game.state.route).toBe('citizen'); expect(game.state.role).toBe('prosecutor.trial');
    expect(a4).toMatchObject({ open: 'all', visit: 'give', list: 'fine', e5: 'drop', coat: 'legal', gao: 'agree', prep: 'fair', ask: 'evidence', c28: 'out', strike: 'keep' });
    expect(admitted(game)).toMatchObject({ E4: true, E5: false, E7: false, E12: true, E13: true });
    expect(path).not.toContain('A4.court.040'); expect(path).not.toContain('A4.court.220'); expect(path.at(-1)).toBe('A4.hall.320');
  });
  it('外套不是依搜索票扣到：坦白就權衡採用，硬說合法就排除', () => {
    const state = from({ 'A1.apply.130': 'none' });
    expect(admitted(play('A4', {}, state).game)['E4']).toBe(true);
    const claim = play('A4', { 'A4.court.220': 'claim' }, state);
    expect(admitted(claim.game)['E4']).toBe(false); expect(claim.path).toContain('A4.court.430');
  });
  it('不管怎麼主張，警詢筆錄都不能用', () => {
    for (const c of ['drop', 'court', 'fight']) expect(admitted(play('A4', { 'A4.court.100': c }).game)['E5']).toBe(false);
  });
  it('不起訴又被命令起訴：沈柏舟沒有被羈押，照樣走得完', () => {
    const { path, game } = play('A4', {}, from({}, { 'A3.decide.030': 'drop' }));
    expect(path).toContain('A4.court.020'); expect(game.state.detention).toBe('released'); expect(path.at(-1)).toBe('A4.hall.320');
  });
  it('第三章漏掉的事，這裡會補回來', () => {
    expect(play('A4', {}, from({}, { 'A3.gao.010': 'skip', 'A3.psych.010': 'no' })).path).toEqual(expect.arrayContaining(['A4.take.030', 'A4.court.400']));
    expect(play('A4', {}, from({}, { 'A3.gao.200': 'drop' })).path).toContain('A4.take.020');
  });
  it('沒有主動開示訪查紀錄，準備程序會被辯護人提出來', () => {
    for (const c of ['wait', 'hide']) expect(play('A4', { 'A4.open.110': c }).path).toContain('A4.court.045');
  });
  it('違法的兩個選項各記一個錯誤', () => {
    const codes = (pick: Record<string, string>) => play('A4', pick).game.state.errors.map((e) => e.code);
    expect(codes({ 'A4.open.110': 'hide' })).toEqual(['ERR_HIDE_EVIDENCE']); expect(codes({ 'A4.meet.010': 'coach' })).toEqual(['ERR_COACH']);
  });
});
