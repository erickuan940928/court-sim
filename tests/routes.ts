// 固定路線共用（PHASES P6）：seed 用 0；沒指定的格選看得到的第一個 ok，沒有 ok 就選第一個
import { BOOK } from '../src/content/story.ts';
import { choose, docBody, drawDeck, moves, next, seeded, start, visibleChoices, visibleDocs, type Step } from '../src/engine/engine.ts';
import { apply, fill, freshState, test, type State } from '../src/engine/state.ts';
import type { Choice, Node, Verdict } from '../src/engine/types.ts';
import { boardProblems, checkThings } from '../tools/story-rules.ts';
import { board, epilogue, type Board } from '../src/rules/verdict.ts';

/** picks 的代號省略章名，值可以是依序的好幾個 */
export type Picks = Record<string, string | string[]>;
export function play(chapter: string, picks: Picks = {}, carry?: State, seed = 0): Step[] {
  const left = Object.fromEntries(Object.entries(picks).map(([k, v]) => [`${chapter}.${k}`, [v].flat()]));
  const out = [start(BOOK, chapter, { random: () => (seed ? (seed + 0.5) / 2 ** 32 : 0), ...(carry && { carry }) })];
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
/** 證據少的第二章 */
export const FEW: Picks = { 'rule.110': 'weigh', 'rule.120': 'weighOut', 'rule.140': 'both', 'rule.150': 'paper', 'rule.170': 'none', 'rule.180': 'deny', 'rule.190': 'deny', 'rule.200': 'call' };
export const few = () => endOf(play('J2', { ...DROP, ...FEW }));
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

/** 一條路線從 first 這一章起，到結局 */
const chain = (first: string, other: 'citizen' | 'ordinary') => BOOK.stories.filter((s) => s.chapter.order >= BOOK.story(first).chapter.order && s.chapter.route !== other && !s.chapter.line && !s.chapter.case);
/** 三位法官路線 */
const ordinary = (first: string) => chain(first, 'citizen');
/** 一路接著玩到結局。pick 決定每一格選哪個，回傳每一章的步驟 */
function runOn(first: string, pick: (node: Node, open: Choice[]) => string): Step[] {
  const out: Step[] = [];
  let carry: State | undefined;
  for (const { chapter } of ordinary(first)) {
    out.push(start(BOOK, chapter.id, { random: () => 0, ...(carry && { carry }) }));
    while (out.at(-1)!.node) {
      const { node, game } = out.at(-1)!;
      const open = moves(node!, game.state).map((id) => node!.choices?.find((c) => c.id === id)).filter((c) => c && !c.hidden) as Choice[];
      out.push(node!.choices ? choose(BOOK, game, pick(node!, open)) : next(BOOK, game));
    }
    carry = out.at(-1)!.game.state;
  }
  return out;
}
const firstOf = (open: Choice[], ...wanted: Verdict[]) => (wanted.map((v) => open.find((c) => c.verdict === v)).find(Boolean) ?? open[0]!).id;
/** PHASES P7 的基本選擇，每一條固定路線都先加上 */
const BASE: Picks = { 'J2.route.130': 'drop', 'J5.view.040': 'none', 'J5.pen.100': 'y15', 'J5.pen.200': 'y15', 'J5.sum.030': 'y24' };
/** picks 的代號要寫章名 */
export function toEnd(picks: Picks = {}, first = 'J2'): Step[] {
  const own = Object.fromEntries(Object.entries(picks).map(([k, v]) => [k, [v].flat()]));
  const out = runOn(first, (node, open) => own[node.id]?.shift() ?? (picks[node.id] ? undefined : BASE[node.id] as string | undefined) ?? firstOf(open, 'ok'));
  for (const [id, rest] of Object.entries(own)) if (rest.length) throw new Error(`${id} 沒有用到：${rest.join()}`);
  return out;
}
/** 從第一章起，每一格都選最糟的 */
export const worst = () => runOn('J1', (_, open) => firstOf(open, 'illegal', 'flaw'));

/** 傷害致死、漏三樣：固定路線裡好幾條共用 */
export const INJURY: Picks = { 'J2.rule.170': 'policy', 'J4.step.100': ['ask', 'pen', 'argue'], 'J4.step.200': ['family', 'sargue', 'final'], 'J5.vote.luo': 'injury', 'J5.vote.he': 'injury', 'J5.pen.110': 'y12', 'J5.pen.210': 'y12', 'J5.sum.030': 'y20' };
export const MISS: Picks = { 'J3.fin.020': 'd0601', 'J4.open.100': 'goLate', 'J4.exh.170': 'skip', 'J4.step.200': ['family', 'sargue', 'close'] };
const DEATH: Picks = { 'J5.pen.100': 'death', 'J5.pen.200': 'death' };
/** 十三條（第十四條「故意違法」是 worst） */
export const FINALS: Record<string, () => Step[]> = {
  全對: () => toEnd({}, 'J1'),
  '提出疑點，判無罪': () => toEnd({ 'J5.view.040': 'doubt', 'J5.vote.luo': 'none', 'J5.vote.he': 'none' }),
  外套排除: () => toEnd({ 'J2.rule.120': 'weighOut' }),
  外套排除還判有罪: () => toEnd({ 'J2.rule.120': 'weighOut', 'J5.view.040': 'weigh' }),
  外套沒有權衡就排除: () => toEnd({ 'J2.rule.120': 'flat' }),
  採用警詢筆錄: () => toEnd({ 'J2.rule.110': 'weigh' }),
  變更罪名沒有告知: () => toEnd({ ...INJURY, 'J5.vote.050': 'lighter' }),
  變更罪名有告知: () => toEnd(INJURY),
  漏掉的補回來: () => toEnd(MISS),
  漏掉的不補: () => toEnd({ ...MISS, 'J5.miss.100': 'leave' }),
  死刑: () => toEnd(DEATH),
  死刑理由不足: () => toEnd({ ...DEATH, 'J5.write.250': 'two' }),
  死刑條件不夠: () => toEnd({ ...DEATH, 'J2.rule.170': 'policy', 'J5.view.040': 'weigh' }),
};

/** 畫面上看得到的字，不能留下沒換掉的 {路徑} 或 undefined */
export function clean(step: Step) {
  const { state, chapter } = step.game;
  const { node } = step;
  const story = BOOK.story(chapter);
  const w = node?.widget;
  const words = [state.view.date, node?.text, ...(node?.choices ?? []).map((c) => c.text), ...step.game.log.slice(-4).map((l) => l.text), ...visibleDocs(story, state).flatMap((d) => docBody(d, state)),
    ...(w?.kind === 'warrant' ? w.form.head.map(([, v]) => fill(v, state)) : []),
    ...[node?.board, w?.kind === 'vote' && w.of].flatMap((id) => (id ? Object.values(board(state, id)).flatMap((v) => (typeof v === 'string' ? v : v.flatMap((r: Board['rows'][number]) => [r.name, r.text, r.sum ?? '']))) : []))];
  if (!node && story.ending) {
    const { courts, notes } = epilogue(state);
    const match = story.ending.match.find((m) => test(m.if, state));
    if (!match) throw new Error('結局頁沒有合適的比較');
    words.push(match.text, ...notes, ...courts.flatMap((c) => [c.court, c.date, c.result, c.why]));
  }
  for (const t of words) if (t && /[{}]|undefined|NaN|null/.test(t)) throw new Error(`${node?.id ?? 'END'}：${t}`);
}
/** 從 first 隨機玩到結局 times 次。done 收集最後一章走過的格與選項；carries 是前一章的結果，有給就從裡面抽；last 是最後一章，K5 就走國民法官路線 */
export function randomEnds(first: string, times: number, seed: number, done = new Set<string>(), carries: State[] = [], last: 'J5' | 'K5' = 'J5') {
  const random = seeded(seed);
  const chapters = chain(first, last === 'K5' ? 'ordinary' : 'citizen').map((s) => s.chapter.id);
  game: for (let i = 0; i < times; i++) {
    let carry = carries[Math.floor(random() * carries.length)];
    for (const id of chapters) {
      let step = start(BOOK, id, { random, ...(carry && { carry }) });
      for (let n = 0; ; n++) {
        if (n > 1000) throw new Error(`${step.node?.id} 走不完`);
        if (step.node) checkThings(step, step.node, (where, what) => { throw new Error(`${where} ${what}`); });
        if (id === last) {
          clean(step);
          for (const x of step.entered) done.add(x);
          const { node, game: { state } } = step;
          const vote = node?.widget?.kind === 'vote' ? node.widget.of : undefined;
          if (last === 'K5') for (const bad of [...(node?.board ? boardProblems(state, node.board, true) : []), ...(vote ? boardProblems(state, vote, false) : [])]) throw new Error(`${node!.id} ${bad}`);
        }
        if (!step.node) break;
        if (step.node.choices && !visibleChoices(step.node, step.game.state).length) throw new Error(`${step.node.id} 看不到選項`);
        const all = moves(step.node, step.game.state);
        const pick = all[Math.floor(random() * all.length)]!;
        if (pick !== null) done.add(`${step.node.id} ${pick}`);
        step = pick === null ? next(BOOK, step.game) : choose(BOOK, step.game, pick);
      }
      carry = step.game.state;
      if (last === 'K5' && carry.route !== 'citizen') { i--; continue game; } // 第二章選了三位法官，這一次不算
    }
  }
}
/** 隨機玩一章 times 次，每次停下來都檢查文字和物件；每一格、每個選項都要出現過。before 是前面依序要先隨機玩過的章，第一章要走到國民法官路線；absent 是這種起點本來就不會到的格（要前面的章節選了別的才有），多一個少一個都算錯；end 檢查結束時的狀態 */
export function randomChapter(id: string, times: number, seed: number, before: string[] = [], absent: string[] = [], end: (s: State) => void = () => {}) {
  const random = seeded(seed);
  const seen = new Set<string>();
  const run = (chapter: string, carry: State | undefined, visit: (s: Step, pick: string | null) => void) => {
    let step = start(BOOK, chapter, { random, ...(carry && { carry }), ...(chapter === id && random() < 0.6 && { deck: drawDeck(random, BOOK.story(id).chapter.line) }) }); // 變化（P16a）
    for (let n = 0; step.node; n++) {
      if (n > 1000) throw new Error(`${step.node.id} 走不完`);
      const all = moves(step.node, step.game.state);
      const pick = all[Math.floor(random() * all.length)]!;
      visit(step, pick);
      step = pick === null ? next(BOOK, step.game) : choose(BOOK, step.game, pick);
    }
    return step;
  };
  const carries: State[] = [];
  while (before.length && carries.length < 150) {
    let state: State | undefined;
    for (const chapter of before) {
      state = run(chapter, state, () => {}).game.state;
      if (state.route !== 'citizen') break;
    }
    if (state!.route === 'citizen') carries.push(state!);
  }
  for (let i = 0; i < times; i++) {
    const last = run(id, carries[i % carries.length], (step, pick) => {
      clean(step);
      checkThings(step, step.node!, (where, what) => { throw new Error(`${where} ${what}`); });
      for (const x of step.entered) seen.add(x);
      if (pick !== null) seen.add(`${step.node!.id} ${pick}`);
    });
    if (last.game.node !== 'END') throw new Error('沒有走到 END');
    for (const x of last.entered) seen.add(x);
    end(last.game.state);
  }
  const all = BOOK.story(id).nodes.flatMap((n) => [n.id, ...(n.choices ?? []).filter((c) => !c.hidden).map((c) => `${n.id} ${c.id}`)]);
  const missing = all.filter((x) => !seen.has(x) && !absent.includes(x.split(' ')[0]!));
  if (missing.length) throw new Error(`${times} 次都沒有出現過：${missing.join('、')}`);
  const extra = absent.filter((x) => seen.has(x));
  if (extra.length) throw new Error(`以為到不了，其實到了：${extra.join('、')}`);
}
/** 第六章結束時一定有的值（ENGINE G7，P8c） */
export function endK4(s: State) {
  const j4 = s.f.j4 as Record<string, unknown>;
  if ((s.f.k4 as Record<string, unknown>).delib === undefined) throw new Error('沒有 f.k4.delib');
  for (const k of ['asked', 'pen', 'argued', 'sargued']) if (j4[k] === undefined) throw new Error(`沒有 f.j4.${k}`);
  if (j4.final === undefined && !s.errors.some((e) => e.code === 'ERR_NO_FINAL_STATEMENT')) throw new Error('沒問最後陳述，也沒有記錯誤');
}

// ── 國民法官路線的第七章（PHASES P9）──
const BASE_K5: Record<string, string> = { 'pen.100': 'y15', 'pen.200': 'y15', 'sum.030': 'y24' };
/** 第七章的固定路線：從章節的 init 開始，先改狀態再玩。base 傳 {} 就不用基本選擇 */
export function verdictNine(picks: Picks = {}, change: (s: State) => void = () => {}, base = BASE_K5): Step[] {
  const state = freshState('A');
  apply(BOOK.story('K5').chapter.init, state, () => {});
  change(state);
  const wants = { ...base, ...picks };
  // 沒有走到的基本選擇不算錯，自己指定的一定要用到
  const went = new Set(via(play('K5', picks, state)));
  return play('K5', Object.fromEntries(Object.entries(wants).filter(([k]) => k in picks || went.has(`K5.${k}`))), state);
}
const unused = (id: string) => (s: State) => { s.ev[id]!.investigated = false; };
const fault = (code: string, node: string) => (s: State) => { s.errors.push({ code, node } as State['errors'][number]); };
const f = (s: State, k: string) => s.f[k] as Record<string, unknown>;
const KILL: Picks = { 'pen.100': 'death', 'pen.200': 'death', 'death.020': 'full' };
const NO_FINAL = fault('ERR_NO_FINAL_STATEMENT', 'K4.step.200');
/** 兩個罪名都改成傷害致死，審理時沒有告知過 */
export const lesser = (picks: Picks = {}) => verdictNine({ 'vote.luo': 'injury', 'vote.he': 'injury', ...picks }, (s) => { unused('E10')(s); (s as unknown as { notice: { lesser: boolean } }).notice.lesser = false; }, {});
export const NINES: Record<string, () => Step[]> = {
  全對: () => verdictNine(),
  死刑: () => verdictNine(KILL),
  死刑沒說清楚: () => verdictNine({ ...KILL, 'death.020': 'short' }),
  預謀的證據不夠: () => verdictNine(KILL, unused('E10')),
  外套排除: () => verdictNine({}, (s) => { s.ev.E4!.admitted = false; unused('E4')(s); }),
  由你決定: () => verdictNine({ 'vote.luo': 'none', 'vote.he': 'none' }, unused('E10')),
  少數意見: () => verdictNine({ 'vote.luo': 'none', 'vote.he': 'none' }),
  補最後陳述: () => verdictNine({}, NO_FINAL),
  沒有補: () => verdictNine({ 'miss.040': 'leave' }, NO_FINAL),
  改罪名: () => lesser(),
  人數不足: () => verdictNine({}, fault('ERR_CITIZEN_SHORTAGE', 'K3.sick.010')),
  選任補救過: () => verdictNine({}, (s) => { fault('ERR_SELECTION', 'K1.ask.110')(s); f(s, 'k1').used = 'some'; }),
  '3 號解任過': () => verdictNine({}, (s) => { f(s, 'k3').third = 'out'; }),
};
/** 一路從第一章玩國民法官路線到結局，每一章接著前一章 */
export function citizenToEnd(picks: Record<string, Picks> = {}): Step[][] {
  let carry: State | undefined;
  return chain('J1', 'ordinary').map(({ chapter: { id } }) => { const steps = play(id, picks[id], carry); carry = endOf(steps); return steps; });
}
