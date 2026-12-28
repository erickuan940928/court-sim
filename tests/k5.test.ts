import { describe, expect, it } from 'vitest';
import { nodes } from '../src/content/k5.ts';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, resume, type Step } from '../src/engine/engine.ts';
import { Saves } from '../src/engine/save.ts';
import { appeal, epilogue } from '../src/rules/verdict.ts';
import { heads } from '../tools/story-rules.ts';
import { citizenToEnd, clean, endOf, FEW, lesser, NINES, play, randomEnds, via, type Picks } from './routes.ts';

type Want = { crimes: string; pen?: [unknown, unknown, unknown]; how: string; ground?: string; at?: string; via?: string[]; not?: string[]; courts?: number };
const M24 = { crimes: 'murder', pen: [15, 15, 24] } as Pick<Want, 'crimes' | 'pen'>;
const NONE = { crimes: 'none', pen: [undefined, undefined, undefined] } as Pick<Want, 'crimes' | 'pen'>;
const LIFE = { crimes: 'murder', pen: ['life', 'life', 'life'], how: 'dismiss', via: ['K5.death.055'], not: ['K5.death.050'] } as Want;
const CLEAN = { how: 'dismiss', ground: 'clean' };
const WANT: Record<string, Want> = {
  全對: { ...M24, ...CLEAN, at: '2027-06-14 15:00' },
  死刑: { crimes: 'murder', pen: ['death', 'death', 'death'], how: 'dismiss', via: ['K5.death.050'], courts: 3 },
  死刑沒說清楚: LIFE,
  預謀的證據不夠: LIFE,
  外套排除: { ...NONE, ...CLEAN, at: '2027-06-11 18:40' },
  由你決定: { ...NONE, how: 'dismiss' },
  少數意見: { crimes: 'murder', how: 'dismiss', via: ['K5.write.020'] },
  補最後陳述: { ...M24, ...CLEAN, at: '2027-06-15', via: ['K5.again.022'] },
  沒有補: { ...M24, how: 'quash', ground: 'final', not: ['K5.again.022'] },
  改罪名: { crimes: 'injury', how: 'dismiss', at: '2027-06-15', via: ['K5.vote.050', 'K5.again.060'] },
  人數不足: { ...M24, how: 'remand', ground: 'court' },
  選任補救過: { ...M24, ...CLEAN },
  '3 號解任過': { ...M24, ...CLEAN },
};
const at = (steps: Step[], seat: string) => new Set(steps.filter((s) => s.node).flatMap((s) => Object.entries(s.game.state.view.seats).filter(([, v]) => v === seat).map(([who]) => who)));

describe('第七章的固定路線', () => {
  it('十三條都有列', () => expect(Object.keys(NINES)).toEqual(Object.keys(WANT)));
  it.each(Object.keys(WANT))('%s', (name) => {
    const steps = NINES[name]!();
    const w = WANT[name]!;
    const s = endOf(steps);
    const a = appeal(s);
    expect([s.verdict?.luo, s.verdict?.he]).toEqual([w.crimes, w.crimes]);
    if (w.pen) expect([s.sentence?.luo, s.sentence?.he, s.sentence?.total]).toEqual(w.pen);
    expect(a.how).toBe(w.how);
    if (w.ground) expect(a.ground).toBe(w.ground);
    const said = steps.find((x) => x.node?.id === 'K5.say.020')!.game.state.view.date;
    if (w.at) expect(said.startsWith(w.at), said).toBe(true);
    expect(via(steps)).toEqual(expect.arrayContaining(w.via ?? []));
    for (const id of w.not ?? []) expect(via(steps)).not.toContain(id);
    if (w.courts) expect(epilogue(s).courts).toHaveLength(w.courts);
    for (const x of steps) clean(x);
  });
  it('3 號解任過：會議室和法庭都是備位 2 號坐 3 號的位子；沒有解任過就是 3 號自己', () => {
    const [out, stay] = [NINES['3 號解任過']!(), NINES.全對!()];
    for (const seat of ['meet3', 'citizen3']) { expect(at(out, seat), seat).toEqual(new Set(['reserve_2'])); expect(at(stay, seat), seat).toEqual(new Set(['citizen_3'])); }
  });
  it('讀檔回到同一格，文字、位子、桌上的東西都一樣', () => {
    for (const name of ['補最後陳述', '由你決定']) for (const { node, game } of NINES[name]!()) {
      const data = new Map<string, string>();
      const saves = new Saves(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }), BOOK);
      saves.save(game);
      const back = resume(BOOK, saves.load().ok!);
      expect([back.node?.text, back.game.state.view]).toEqual([node?.text, game.state.view]);
    }
  });
});

it('表決板上的人數', () => expect(['1～6 號、葉沛琪、莊惟中、你', '1～3 號、5 號', '2、4 號、你', ''].map(heads)).toEqual([9, 4, 3, 0]));

it('第七章的格不會還指到第五章的 J5', () => {
  const { chapter } = BOOK.story('K5');
  expect(JSON.stringify([nodes, chapter])).not.toContain('J5.');
  expect(nodes.every((n) => n.id.startsWith('K5.'))).toBe(true);
});

it('從第一章走國民法官路線，一章接一章玩到結局，全部走第一個妥適', () => {
  const all = citizenToEnd();
  expect(all.map((s) => s[0]!.game.chapter)).toEqual(['J1', 'J2', 'K1', 'K2', 'K3', 'K4', 'K5']);
  for (const steps of all) expect(steps.at(-1)!.game.node).toBe('END');
  expect(chapterAfter(BOOK, all.at(-2)!.at(-1)!.game)?.go).toBe('下一章：第七章　評議與判決');
  expect(chapterAfter(BOOK, all.at(-1)!.at(-1)!.game)).toBeUndefined();
  const end = endOf(all.at(-1)!);
  expect(appeal(end).how).toBe('dismiss');
  // 程序檢討七章都有內容
  for (const id of ['J1', 'J2', 'K1', 'K2', 'K3', 'K4', 'K5']) expect(end.choices.some((c) => c.node.startsWith(`${id}.`)), id).toBe(true);
});

it('直接從第七章開始隨機玩 600 次；和固定路線合起來，每一格、每個選項都出現過', () => {
  const done = new Set<string>();
  for (const steps of [...Object.values(NINES).map((f) => f()), lesser({ 'vote.050': 'lighter' }), lesser({ 'vote.050': 'explain' }), citizenToEnd().at(-1)!]) {
    for (const x of steps) for (const id of x.entered) done.add(id);
    for (const c of endOf(steps).choices) done.add(`${c.node} ${c.choice}`);
  }
  randomEnds('K5', 600, 20261227, done, [], 'K5');
  // 前面章節選了別的才會到的格：從第二章照指定的選法玩到第六章，再從第七章隨機玩
  const calls = { K2: { 'ev.145': 'skip' } }, close = { K4: { 'step.200': ['family', 'sargue', 'close'] } }, out = { K3: { 'hear.050': 'out' } }, sure = { K3: { 'cai.140': 'sustain', 'cai.220': 'sustain', 'gao.090': 'sustain' } };
  const before: Record<string, Picks>[] = [{}, sure, { J2: { 'rule.180': 'deny' }, ...sure }, { J2: { 'rule.170': 'policy' }, ...calls, ...sure }, { J2: FEW }, calls, { ...calls, ...close, ...out }, { J2: { 'rule.120': 'weighOut' }, ...close }, { J2: { 'rule.110': 'weigh' }, ...calls }, { J2: { 'rule.170': 'policy' }, ...out }, { J2: { 'rule.110': 'weigh', 'rule.120': 'weighOut' }, ...close, ...out }];
  const carries = before.map((picks) => endOf(citizenToEnd(picks).at(-2)!));
  const card = (s: ReturnType<typeof endOf>, card: object, j3: object = {}, j2: object = {}) => { const c = structuredClone(s); c.f['card'] = card; Object.assign(c.f['j3'] as object, j3); Object.assign(c.f['j2'] as object, j2); return c; }; // 每局的變化（P16b）
  carries.push(card(carries[0]!, { coat: 'open', gao: 'silent' }, { o4: 'overrule' }, { gao: true }), card(carries[0]!, { coat: 'open', cai: 'blur', gao: 'silent' }, { o2: 'sustain', o4: 'sustain' }, { gao: true }));
  for (const c of carries.slice(-2)) c.ev['E4'] = { ...c.ev['E4']!, admitted: true, investigated: true };
  const want = nodes.flatMap((n) => [n.id, ...(n.id === 'K5.sum.030' ? [] : (n.choices ?? []).map((c) => `${n.id} ${c.id}`))]);
  const left = () => want.filter((x) => !done.has(x));
  for (let i = 0; i < 12 && left().length; i++) randomEnds('K5', 200, i, done, carries, 'K5');
  expect(left()).toEqual([]);
}, 120000);

it('三位法官的第五章不受影響：沒有下一章，也不會走到第七章', () => expect(chapterAfter(BOOK, play('J5').at(-1)!.game)).toBeUndefined());
