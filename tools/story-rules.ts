// 劇本檢查（ENGINE G7）。純函式，由 tests/ 測試；tools/check-content.ts 會呼叫。
import { choose, moves, next, start, type Book, type Step, type Story } from '../src/engine/engine.ts';
import { SEES } from '../src/engine/sight.ts';
import { homePosture } from '../src/engine/state.ts';
import type { Effect, Node } from '../src/engine/types.ts';
import { lawProblem, type LawText } from '../src/rules/law.ts';
import { checkText, CHOICE_MAX, NODE_MAX, textLength, type Problem } from './content-rules.ts';

const PLAYS = 300;
const MAX_STEPS = 2000;

/** codes：ENGINE G5 列出的錯誤代碼 */
export function checkStory(book: Book, law: LawText, codes: ReadonlySet<string>): Problem[] {
  const out: Problem[] = [];
  const ids = new Set<string>();
  for (const s of book.stories) {
    for (const n of s.nodes) {
      if (ids.has(n.id)) out.push({ where: n.id, what: '格代號重複' });
      ids.add(n.id);
    }
  }
  for (const s of book.stories) {
    for (const n of s.nodes) out.push(...checkNode(n, law, codes));
    for (const d of s.docs) for (const t of [d.title, ...d.body]) out.push(...checkText(`文件 ${d.id}`, t));
  }
  const links = book.stories.flatMap(checkLinks);
  out.push(...links);
  // 連結有錯時玩不起來，先修好再說
  if (!links.length) for (const s of book.stories) out.push(...playMany(book, s));
  return out;
}

function checkNode(n: Node, law: LawText, codes: ReadonlySet<string>): Problem[] {
  const out: Problem[] = [];
  const bad = (what: string, where = n.id) => out.push({ where, what });
  const text = (t: string | undefined, max: number, where: string) => {
    if (!t) return;
    out.push(...checkText(where, t));
    if (textLength(t) > max) bad(`${textLength(t)} 字，超過 ${max} 字`, where);
  };
  const cite = (refs: string[] | undefined, where: string) => { for (const r of refs ?? []) { const p = lawProblem(r, law); if (p) bad(p, where); } };
  const effects = (list: Effect[] | undefined) => { for (const e of list ?? []) text(e.log, NODE_MAX, `${n.id} 紀錄`); };

  text(n.text, NODE_MAX, n.id);
  text(n.step, NODE_MAX, n.id);
  cite(n.law, n.id);
  effects(n.set);
  if (n.choices && n.branch) bad('有選項的格不能寫 branch，分歧寫在選項的 next');
  if (n.widget && !n.choices) bad('有 widget 就要有 choices');
  if (n.choices) {
    if (!n.choices.some((c) => !c.if && !c.hidden)) bad('至少要有一個選項沒有 if 也沒有 hidden');
    if (new Set(n.choices.map((c) => c.id)).size !== n.choices.length) bad('選項代號重複');
    if (n.who && !n.widget && n.cam === 'bench' && n.who !== 'presiding') bad('別人說話又有選項時，要用近景鏡位');
  }
  for (const c of n.choices ?? []) {
    const where = `${n.id} 選項 ${c.id}`;
    text(c.text, CHOICE_MAX, where);
    text(c.why, Infinity, where);
    if (!c.why?.trim()) bad('沒有寫 why', where);
    if (!c.law?.length) bad('沒有寫 law', where);
    cite(c.law, where);
    effects(c.set);
    if (c.verdict === 'illegal' && !c.err) bad('違法的選項要寫 err', where);
    if (c.verdict !== 'illegal' && c.err) bad('不是違法的選項不能寫 err', where);
    if (c.err && !codes.has(c.err)) bad(`ENGINE G5 沒有這個代碼：${c.err}`, where);
  }
  const w = n.widget;
  if (w?.kind === 'objection') {
    for (const t of [w.ask.text, w.ground, w.reply]) text(t, NODE_MAX, `${n.id} 異議`);
    if (!n.choices?.some((c) => c.id === w.late)) bad(`late 指的選項不存在：${w.late}`);
    // 畫面固定：有理由在左、駁回在右
    if (n.choices?.filter((c) => !c.hidden).map((c) => c.id).join() !== 'sustain,overrule') bad('異議的按鈕要依序是 sustain、overrule');
  }
  return out;
}

function targets(n: Node): string[] {
  return [...(n.choices ?? []).map((c) => c.next), ...(n.branch ?? []).map((b) => b.to), ...(n.next ? [n.next] : [])];
}

function checkLinks(s: Story): Problem[] {
  const out: Problem[] = [];
  const nodes = new Map(s.nodes.map((n) => [n.id, n]));
  if (!nodes.has(s.chapter.start)) return [{ where: s.chapter.id, what: `start 指到不存在的格：${s.chapter.start}` }];
  const first = nodes.get(s.chapter.start)!;
  if (!first.scene || !first.cam || !first.step) out.push({ where: first.id, what: '一章的第一格要寫 scene、cam、step' });
  const from = new Map<string, string[]>();
  for (const n of s.nodes) {
    if (!n.next && (!n.choices || n.if || n.branch)) out.push({ where: n.id, what: '缺少 next' });
    for (const t of targets(n)) {
      if (t !== 'END' && !nodes.has(t)) out.push({ where: n.id, what: `指到不存在的格：${t}` });
      from.set(t, [...(from.get(t) ?? []), n.id]);
    }
  }
  const spread = (begin: string, step: (id: string) => string[]) => {
    const seen = new Set([begin]);
    for (const id of seen) for (const t of step(id)) seen.add(t);
    return seen;
  };
  const reached = spread(s.chapter.start, (id) => { const n = nodes.get(id); return n ? targets(n) : []; });
  const ending = spread('END', (id) => from.get(id) ?? []);
  for (const n of s.nodes) {
    if (!reached.has(n.id)) out.push({ where: n.id, what: '走不到這一格' });
    if (!ending.has(n.id)) out.push({ where: n.id, what: '從這一格走不到 END' });
  }
  return out;
}

/** 固定種子的亂數 */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 隨機玩很多次：都要走得到 END，每一格都要出現過，說話的人要在場、看得到臉 */
function playMany(book: Book, s: Story): Problem[] {
  const random = seeded(20261224);
  const found = new Map<string, Problem>();
  const seen = new Set<string>();
  const report = (where: string, what: string) => found.set(`${where}${what}`, { where, what });
  for (let i = 0; i < PLAYS; i++) {
    let last = s.chapter.start;
    try {
      let step: Step = start(book, s.chapter.id, { random });
      for (let n = 0; ; n++) {
        for (const id of step.entered) seen.add(id);
        if (!step.node) break;
        last = step.node.id;
        if (n >= MAX_STEPS) { report(last, `走了 ${MAX_STEPS} 格還沒結束`); break; }
        checkSight(step, step.node, s, report);
        const options = moves(step.node, step.game.state);
        const pick = options[Math.floor(random() * options.length)]!;
        step = pick === null ? next(book, step.game) : choose(book, step.game, pick);
      }
    } catch (e) {
      report(last, e instanceof Error ? e.message : String(e));
    }
  }
  for (const n of s.nodes) if (!seen.has(n.id)) report(n.id, `玩了 ${PLAYS} 次都沒有走到，條件可能永遠不成立`);
  return [...found.values()];
}

function checkSight(step: Step, node: Node, s: Story, report: (where: string, what: string) => void) {
  const { view } = step.game.state;
  for (const role of Object.keys(node.anim ?? {}) as (keyof NonNullable<Node['anim']>)[]) {
    if (node.stage?.some((c) => ('exit' in c && c.exit === role) || ('remove' in c && c.remove === role))) continue; // 正要離場
    if (!(role in view.posture)) report(node.id, `anim 裡的 ${role} 不在場`);
    else if (node.anim![role] === 'sit' && homePosture(view.seats[role]) === 'stand') report(node.id, `${role} 的位子沒有椅子，不能坐`);
  }
  const { who } = node;
  if (!who || node.voice || who === s.chapter.me) return;
  if (who.startsWith('citizen_') && !view.seats[who]) {
    if (!(who in view.posture)) report(node.id, `${who} 不在場`);
    else if (view.cam !== 'audience') report(node.id, `鏡位 ${view.cam} 看不到旁聽人`);
    return;
  }
  const seat = view.seats[who];
  if (!seat) report(node.id, `說話的 ${who} 不在場`);
  else if (!SEES[view.cam].includes(seat)) report(node.id, `鏡位 ${view.cam} 看不到說話的 ${who}`);
}
