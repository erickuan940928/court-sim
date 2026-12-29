// 檢察官線第一章（CASE C17）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, choose, next, start, visibleChoices, visibleDocs, docBody, type Game } from '../src/engine/engine.ts';

/** 沒寫到的格選第一個 ok，沒有 ok 就選第一個 */
function play(pick: Record<string, string> = {}) {
  const path: string[] = [];
  let step = start(BOOK, 'A1', { random: () => 0 });
  while (step.node) {
    const { node } = step;
    path.push(node.id);
    const open = node.choices && visibleChoices(node, step.game.state);
    step = open ? choose(BOOK, step.game, pick[node.id] ?? (open.find((c) => c.verdict === 'ok') ?? open[0]!).id) : next(BOOK, step.game);
  }
  return { path, game: step.game, a1: step.game.state.f['a1'] as Record<string, unknown> };
}
const bad = (g: Game) => g.state.choices.filter((c) => c.verdict === 'flaw' || c.verdict === 'illegal').length;
const report = (g: Game) => visibleDocs(BOOK.story('A1'), g.state).flatMap((d) => docBody(d, g.state)).join('');

describe('檢察官線第一章', () => {
  it('全對：沒有瑕疵，車子依搜索票搜索', () => {
    const { game, a1, path } = play();
    expect(bad(game)).toBe(0); expect(game.state.errors).toEqual([]);
    expect(a1).toMatchObject({ shoe: 'keep', dna: 'all', ruan: 'sworn', interp: true, phone: 'limit', kin: 'cut', car: true, how: 'warrant', rights: true, coat: 'warrant' });
    expect(path).toContain('A1.car.030'); expect(path).not.toContain('A1.car.040');
  });
  it('聲請書漏了車子：要決定筆錄怎麼寫', () => {
    for (const [pick, node] of [['honest', 'A1.car.070'], ['blind', 'A1.car.060'], ['fake', 'A1.car.067']] as const) {
      const { a1, path, game } = play({ 'A1.apply.130': 'none', 'A1.car.050': pick });
      expect(a1['coat']).toBe(pick); expect(path).toContain('A1.car.040'); expect(path).toContain(node); expect(path).not.toContain('A1.car.030');
      expect(game.state.errors.map((e) => e.code)).toEqual(pick === 'fake' ? ['ERR_FALSE_RECORD'] : []);
    }
  });
  it('鞋印沒有記，報告裡就沒有', () => {
    expect(report(play().game)).toContain('鞋印'); expect(report(play({ 'A1.scene.070': 'skip' }).game)).not.toContain('鞋印');
  });
  it('親友的住處照寫，法院會駁回', () => expect(play({ 'A1.apply.120': 'keep' }).path).toContain('A1.apply.220'));
  it('叫警方趁律師沒到先問，是違法', () => expect(play({ 'A1.hunt.050': 'push' }).game.state.errors.map((e) => e.code)).toEqual(['ERR_RIGHTS']));
  it('法官線不受影響：第一章之後還是法官的第二章，檢察官線接自己的章', () => {
    expect(chapterAfter(BOOK, play().game)?.chapter.line).toBe('prosecutor');
    expect(BOOK.stories.filter((s) => s.chapter.line === 'prosecutor').map((s) => s.chapter.id)).toEqual(['A1', 'A2', 'A3', 'A4', 'A5', 'G5', 'A6', 'G6']);
  });
});
