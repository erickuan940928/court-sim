import { describe, expect, it } from 'vitest';
import { nodes } from '../src/content/j5.ts';
import { BOOK } from '../src/content/story.ts';
import { resume, type Step } from '../src/engine/engine.ts';
import type { State } from '../src/engine/state.ts';
import { appeal, epilogue } from '../src/rules/verdict.ts';
import { clean, endOf, few, FINALS, NO_DOUBT, play, randomEnds, three, toEnd, via, worst, type Picks } from './routes.ts';

type Want = { crimes: string; pen: [unknown, unknown, unknown]; how: string; ground: string; after?: [string, unknown]; via?: string[] };
const M24: Pick<Want, 'crimes' | 'pen'> = { crimes: 'murder', pen: [15, 15, 24] };
const NONE: Pick<Want, 'crimes' | 'pen'> = { crimes: 'none', pen: [undefined, undefined, undefined] };
const I20: Pick<Want, 'crimes' | 'pen'> = { crimes: 'injury', pen: [12, 12, 20] };
const DEAD: Pick<Want, 'crimes' | 'pen'> = { crimes: 'murder', pen: ['death', 'death', 'death'] };
const WANT: Record<string, Want> = {
  全對: { ...M24, how: 'dismiss', ground: 'clean' },
  '提出疑點，判無罪': { ...NONE, how: 'dismiss', ground: 'clean' },
  外套排除: { ...NONE, how: 'dismiss', ground: 'clean' },
  外套排除還判有罪: { ...M24, how: 'quash', ground: 'thin', after: ['none', null] },
  外套沒有權衡就排除: { ...NONE, how: 'quash', ground: 'balancing', after: ['murder', 24] },
  採用警詢筆錄: { ...M24, how: 'quash', ground: 'taint', after: ['murder', 24] },
  變更罪名沒有告知: { ...I20, how: 'quash', ground: 'charge' },
  變更罪名有告知: { ...I20, how: 'dismiss', ground: 'clean', via: ['J5.again.020', 'J5.again.120'] },
  漏掉的補回來: { ...M24, how: 'dismiss', ground: 'flaw', via: ['J5.again.020', 'J5.again.110'] },
  漏掉的不補: { ...M24, how: 'quash', ground: 'final' },
  死刑: { ...DEAD, how: 'dismiss', ground: 'clean', via: ['J5.up.050'] },
  死刑理由不足: { ...DEAD, how: 'quash', ground: 'death', after: ['murder', 'life'] },
  死刑條件不夠: { crimes: 'murder', pen: ['life', 'life', 'life'], how: 'dismiss', ground: 'clean', via: ['J5.death.036'] },
};
const check = (steps: Step[], w: Want) => {
  const s = endOf(steps);
  const a = appeal(s);
  expect([s.verdict?.luo, s.verdict?.he]).toEqual([w.crimes, w.crimes]);
  expect([s.sentence?.luo, s.sentence?.he, s.sentence?.total]).toEqual(w.pen);
  expect([a.how, a.ground]).toEqual([w.how, w.ground]);
  if (w.after) expect([a.crimes.luo, a.crimes.he, a.total ?? null]).toEqual([w.after[0], ...w.after]);
  expect(via(steps)).toEqual(expect.arrayContaining(w.via ?? []));
  for (const x of steps) clean(x);
};

describe('一路玩到結局的固定路線', () => {
  it.each(Object.keys(WANT))('%s', (name) => check(FINALS[name]!(), WANT[name]!));
  it('故意違法', () => {
    const steps = worst();
    check(steps, { crimes: 'murder', pen: ['life', 'life', 'life'], how: 'quash', ground: 'basis', after: ['murder', 'life'] });
    expect(endOf(steps).score.guilt).toBe(12);
  });
  it('全對：一個瑕疵、違法都沒有', () => expect(endOf(FINALS.全對!()).choices.filter((c) => c.verdict === 'flaw' || c.verdict === 'illegal')).toEqual([]));
  it('判無罪：第三審的限制引用速審法；死刑有三個審級', () => {
    expect(epilogue(endOf(FINALS['提出疑點，判無罪']!())).law).toEqual(['速審法§9Ⅰ']);
    expect(epilogue(endOf(FINALS.死刑!())).courts).toHaveLength(3);
  });
  it('主文跟著褫奪公權、沒收的選擇變', () => {
    const main = (picks: Picks) => (endOf(toEnd(picks)).f.j5 as { main: { all: string } }).main.all;
    expect(main({ 'J5.write.220': 'none' })).not.toContain('褫奪公權');
    expect(main({ 'J5.write.220': 'some' })).toContain('褫奪公權八年');
    expect(main({ 'J5.write.230': 'wrench' })).toContain('扣案的扳手沒收。');
    expect(main({ 'J5.write.230': 'coat' })).toContain('扣案的外套沒收。');
  });
  it('漏掉三樣，再開辯論補正三格', () => expect((endOf(FINALS.漏掉的補回來!()).f.j5 as { cured: string[] }).cured).toHaveLength(3));
  it('讀檔回到同一格，文字一樣', () => {
    for (const step of FINALS.漏掉的補回來!()) {
      const back = resume(BOOK, JSON.parse(JSON.stringify(step.game)));
      expect([back.node?.text, back.node?.date]).toEqual([step.node?.text, step.node?.date]);
    }
  });
  it('直接從第五章開始隨機玩 600 次；和固定路線合起來，每一格、每個選項都出現過', () => {
    const done = new Set<string>();
    const carries: State[] = [];
    for (const steps of [...Object.values(FINALS).map((f) => f()), worst()]) {
      for (const x of steps) for (const id of x.entered) done.add(id);
      for (const c of endOf(steps).choices) done.add(`${c.node} ${c.choice}`);
      carries.push(steps.find((x) => !x.node && x.game.chapter === 'J4')!.game.state);
    }
    const less = (picks: Picks) => endOf(play('J2', { 'route.130': 'drop', ...picks }));
    // 證據少、疑點沒問出來、沒有精神鑑定、外套排除但疑點沒問出來
    for (const [picks, from] of [[{}, few()], [NO_DOUBT, three()], [{}, less({ 'rule.180': 'deny' })], [{ 'gao.090': 'sustain' }, less({ 'rule.120': 'weighOut' })]] as const) carries.push(endOf(play('J4', {}, endOf(play('J3', picks, from)))));
    const quiet = three(); quiet.f['deck'] = { gao: true, cai: true }; carries.push(endOf(play('J4', {}, endOf(play('J3', {}, quiet))))); // 高啟仁拒絕回答（P16a）
    { const c = structuredClone(carries.at(-1)!); c.f['card'] = { coat: 'open', cai: 'blur', book: 'even', lane: 'heard' }; Object.assign(c.f['j3'] as object, { o2: 'sustain' }); Object.assign(c.f['j2'] as object, { gao: false }); c.ev['E4'] = { ...c.ev['E4']!, admitted: true, investigated: true }; carries.push(c); } // P16b
    randomEnds('J5', 600, 20261226, done);
    const want = nodes.flatMap((n) => [n.id, ...(n.id === 'J5.sum.030' ? [] : (n.choices ?? []).map((c) => `${n.id} ${c.id}`))]);
    const left = () => want.filter((x) => !done.has(x));
    for (let i = 0; i < 12 && left().length; i++) randomEnds('J5', 200, i, done, carries);
    expect(left()).toEqual([]);
  }, 60000);
});
