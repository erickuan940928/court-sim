// 第二個案件「一張提款卡」第一章（P17a，CASE C47）
import { describe, expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, docBody, start, visibleDocs, walkTo } from '../src/engine/engine.ts';
import { Saves } from '../src/engine/save.ts';
import { dealM, type Clues } from '../src/rules/card.ts';
import { clean, endOf, mine, play, randomPlays, via, type Picks } from './routes.ts';

const run = (picks: Picks = {}, seed = 0) => { const steps = play('M1', picks, undefined, seed); steps.forEach(clean); return { steps, s: endOf(steps), path: via(steps).map((x) => x.slice(3)) }; };

describe('一張提款卡：第一章', () => {
  it('妥當的選項沒有瑕疵；一個人審，沒有審判長和其他法官', () => {
    const r = run(); expect(mine(r.steps)).toEqual({ errors: [], flaws: 0 }); expect(r.s.f['m1']).toMatchObject({ panel: 'one', plea: 'deny', point: 'mind', chat: 'whole', su: 'paper', bank: 'yes', past: 'no', report: 'yes', pay: 'med' });
    for (const x of r.steps) for (const who of Object.keys(x.game.state.view.posture)) expect(who).not.toMatch(/presiding|judge_/);
    expect(chapterAfter(BOOK, r.steps.at(-1)!.game)?.chapter.id).toBe('M2'); const d = r.steps.map((x) => x.game.state.view.date); expect(d).toEqual([...d].sort());
  });
  it('情節每局不同，有利不利都有；和真相無關；不抽命案的變化', () => {
    const seen = new Set<string>(), truth: Record<string, Set<string>> = {}; let known = 0;
    for (let seed = 1; seed < 6000; seed += 3) { const [clue, t] = dealM({ seed }), c = clue!.set![1] as Clues, bad = Object.values(c).filter(Boolean).length, key = JSON.stringify(c); expect(bad).toBeGreaterThan(0); expect(bad).toBeLessThan(4); seen.add(key); (truth[key] ??= new Set()).add(t!.set![1] as string); if (t!.set![1] === 'A') known++; }
    expect(seen.size).toBe(14); for (const x of Object.values(truth)) expect(x.size).toBe(2); expect(known).toBeGreaterThan(800); expect(known).toBeLessThan(1200);
    expect(start(BOOK, 'M1', { random: () => 0.7 }).game.state.f['deck']).toBeUndefined();
  });
  it('餘額領光了沒有，桌上的明細和案卷一致', () => {
    const at = (seed: number) => { const r = run({}, seed), step = r.steps.find((x) => /open\.0[56]0/.test(x.game.node))!; return [step.game.state.view.items.desk, docBody(visibleDocs(BOOK.story('M1'), r.s).find((d) => d.id === 'm1.bank')!, r.s).join('')] as const; };
    const [a, x] = at(0), [b, y] = at(15); expect([a, b].sort()).toEqual(['bankLeft', 'bankOut']); expect(a === 'bankOut' ? x : y).toContain('餘額 42 元'); expect(a === 'bankOut' ? y : x).toContain('8,742');
  });
  it('沒有認罪就不能走簡式審判；勸他認罪以後可以收回來', () => {
    expect(run({ 'plea.010': 'simple' }).path).toEqual(expect.arrayContaining(['plea.020', 'plea.030'])); const stop = run({ 'plea.010': 'press' }); expect(stop.path).toContain('push.020'); expect(stop.path).not.toContain('plea.020'); expect(stop.s.f['m1']).toMatchObject({ plea: 'deny' });
    expect(run({ 'plea.010': 'press', 'push.010': 'take' }).path).toContain('plea.030');
  });
  it('合議先保留：聽過雙方意見再決定', () => { expect(run({ 'panel.010': 'later' }).path).toEqual(expect.arrayContaining(['ask.010', 'ask.020', 'ask.030'])); expect(run().path).not.toContain('ask.010'); expect(run({ 'panel.010': 'must' }).path).toContain('panel.020'); });
  it('每一格都走得到；隨機玩 600 次都走得完', () => { for (const n of BOOK.story('M1').nodes) if (n.text) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); randomPlays('M1', 600, [], 71); });
  it('兩個案件的進度分開存，命案沿用原來的名稱', () => {
    const box = new Map<string, string>(), saves = new Saves(() => ({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => void box.set(k, v), removeItem: (k) => void box.delete(k) }), BOOK);
    saves.save(start(BOOK, 'J1', { random: () => 0 }).game); saves.save(start(BOOK, 'M1', { random: () => 0 }).game);
    expect([...box.keys()]).toEqual(['court-sim.save', 'court-sim.save.card']); expect(saves.load().ok?.chapter).toBe('J1'); expect(saves.load('card').ok?.chapter).toBe('M1'); saves.clear('card'); expect(saves.load().ok?.chapter).toBe('J1');
  });
});
