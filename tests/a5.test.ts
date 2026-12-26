// 檢察官線第五章（CASE C21）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, choose, next, start, visibleChoices, type Game } from '../src/engine/engine.ts';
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
  return { path, game: step.game, a5: step.game.state.f['a5'] as Record<string, unknown> };
}
const bad = (g: Game) => g.state.choices.filter((c) => c.verdict === 'flaw' || c.verdict === 'illegal').length;
/** 從第一章一路接下來 */
const from = (pick: Record<string, string> = {}) => ['A2', 'A3', 'A4'].reduce((state, id) => play(id, pick, state).game.state, play('A1', pick).game.state);

describe('檢察官線第五章', () => {
  it('全對：沒有瑕疵，准許的證據都調查了', () => {
    const { game, a5, path } = play('A5');
    expect(bad(game)).toBe(0); expect(path.at(-1)).toBe('A5.end.020');
    expect(a5).toMatchObject({ say: 'plan', ledger: 'gist', tool: 'both', coat: 'fact', ruan: 'open', o1: 'opinion', cai: 'open', ident: 'self', o2: 'none', gao: 'confront', fang: 'plain', shen: 'open' });
    for (const [id, e] of Object.entries(game.state.ev)) expect([id, e.investigated]).toEqual([id, e.admitted === true]);
  });
  it('五章接起來也走得完', () => {
    expect(chapterAfter(BOOK, play('A4').game)?.chapter.id).toBe('A5');
    expect(play('A5', {}, from()).path).toContain('A5.gao.030');
  });
  it('外套被排除：不能提，也沒有調查', () => {
    const { path, game } = play('A5', {}, from({ 'A1.apply.130': 'none', 'A4.court.220': 'claim' }));
    expect(path).toContain('A5.ev.130'); expect(path).not.toContain('A5.ev.110'); expect(game.state.ev['E4']!.investigated).toBe(false);
  });
  it('第四章怎麼對待蔡萬壽，他在法庭上的反應不一樣', () => {
    expect(play('A5', {}, from({ 'A4.meet.010': 'scare' })).path).toContain('A5.cai.040');
    const coach = play('A5', {}, from({ 'A4.meet.010': 'coach' })).path;
    expect(coach).toContain('A5.cai.063'); expect(coach).not.toContain('A5.cai.040');
  });
  it('偵查中沒有查高啟仁，國民法官會問', () => {
    const { path } = play('A5', {}, from({ 'A3.gao.010': 'skip' }));
    expect(path).toContain('A5.gao.080'); expect(path).not.toContain('A5.gao.030');
  });
  it('沒有被羈押的沈柏舟也能審判', () => {
    const { path, game } = play('A5', {}, from({ 'A3.decide.030': 'drop' }));
    expect(path).toContain('A5.open.025'); expect(game.state.detention).toBe('released');
  });
  it('開審陳述提到被排除的筆錄，記一個錯誤', () => {
    const { game, path } = play('A5', { 'A5.open.040': 'police' });
    expect(game.state.errors.map((e) => e.code)).toEqual(['ERR_EXCLUDED_MENTION']); expect(path).toContain('A5.open.055');
  });
});
