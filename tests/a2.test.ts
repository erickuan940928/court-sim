// 檢察官線第二章（CASE C18）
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
  return { path, game: step.game, a2: step.game.state.f['a2'] as Record<string, unknown> };
}
const bad = (g: Game) => g.state.choices.filter((c) => c.verdict === 'flaw' || c.verdict === 'illegal').length;

describe('檢察官線第二章', () => {
  it('全對：沒有瑕疵，最後羈押', () => {
    const { game, a2, path } = play('A2');
    expect(bad(game)).toBe(0); expect(game.state.detention).toBe('detained');
    expect(a2).toMatchObject({ e5: 'aside', ask: 'rest', claim: 'note', bruise: 'open', cite: 'fine', seal: 'part', plead: 'facts' });
    expect(path).not.toContain('A2.court.080'); expect(path).not.toContain('A2.court.150');
  });
  it('第一章接第二章：交代過、沒交代、叫警方先問，江子睿的說法不一樣', () => {
    const talk = (pick: string) => play('A2', {}, play('A1', { 'A1.hunt.050': pick }).game.state).path;
    expect(talk('rights')).toContain('A2.paper.052'); expect(talk('push')).toContain('A2.paper.050'); expect(talk('quick')).toContain('A2.paper.056');
    for (const p of ['rights', 'push', 'quick']) expect(talk(p).filter((x) => ['A2.paper.050', 'A2.paper.052', 'A2.paper.056'].includes(x))).toHaveLength(1);
    expect(chapterAfter(BOOK, play('A1').game)?.chapter.id).toBe('A2');
  });
  it('外套不是依搜索票拿到的，辯護人會提出來', () => {
    expect(play('A2', {}, play('A1', { 'A1.apply.130': 'none' }).game.state).path).toContain('A2.court.080');
  });
  it('認為逾時：書記官提醒；第二次就直接算給你看', () => {
    const { path } = play('A2', { 'A2.clock.100': 'late' });
    expect(path.filter((x) => x === 'A2.clock.100')).toHaveLength(2); expect(path).toContain('A2.clock.120'); expect(path).toContain('A2.clock.130');
  });
  it('違法的三個選項各記一個錯誤', () => {
    const codes = (pick: Record<string, string>) => play('A2', pick).game.state.errors.map((e) => e.code);
    expect(codes({ 'A2.paper.060': 'hide' })).toEqual(['ERR_HIDE_EVIDENCE']); expect(codes({ 'A2.ask.020': 'push' })).toEqual(['ERR_COERCION']); expect(codes({ 'A2.ask.110': 'deal' })).toEqual(['ERR_COERCION']);
  });
  it('把威脅簡訊藏起來，辯護人會問', () => expect(play('A2', { 'A2.write.100': 'all' }).path).toContain('A2.court.150'));
  it('時間表和法官線第一章一樣', () => {
    const rows = (id: string) => { const w = BOOK.node(id).widget; return w?.kind === 'clock' ? w.rows.map((r) => [r.from, r.to, r.off]) : []; };
    expect(rows('A2.clock.100')).toEqual(rows('J1.clock.100'));
  });
});
