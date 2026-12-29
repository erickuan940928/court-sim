// 劇本檢查（ENGINE G7）。純函式，由 tests/ 測試；tools/check-content.ts 會呼叫。
import { choose, docBody, fits, moves, next, seeded, start, visibleChoices, visibleDocs, walkTo, type Book, type Step, type Story } from '../src/engine/engine.ts';
import { LOOKS, PLACES, SCREEN_CAMS, SEES } from '../src/engine/sight.ts';
import { person } from '../src/content/names.ts';
import { fill, homePosture, test, type State } from '../src/engine/state.ts';
import type { Chapter, DoorId, Effect, Node, RoleId, SceneId, SeatId, VoteId } from '../src/engine/types.ts';
import { lawProblem, type LawText } from '../src/rules/law.ts';
import { board, run } from '../src/rules/verdict.ts';
import { ROUTES } from '../src/scene/layout.ts';
import { SPOTS } from '../src/scene/props.ts';
import { checkText, CHOICE_MAX, NODE_MAX, textLength, type Problem } from './content-rules.ts';

/** 至少玩幾次；還有東西沒出現過就繼續，最多到 MAX_PLAYS */
const PLAYS = 300;
const MAX_PLAYS = 8000;
/** 玩這麼多次還沒出現的格，改用找路走過去，不靠運氣 */
const SEEK_AT = 900;
const SEEK_PLAYS = 2000;
const MAX_STEPS = 2000;
/** 依設定不會出現的段落：12 號最後一定會讓他回去（CASE C9），所以沒有「留下」的紀錄 */
const NEVER = new Set(['k1.asked#3']);
/** 第六、第七章沿用 j4 的辯論筆錄，但檢察官引用警詢筆錄那一段第四章已經有了，不會再發生（CASE C9） */
const NEVER_IN: Record<string, string[]> = { K4: ['j4.argue#4'], K5: ['j4.argue#4'] };

/** codes：ENGINE G5 列出的錯誤代碼；most：最多隨機玩幾次 */
export function checkStory(book: Book, law: LawText, codes: ReadonlySet<string>, most = MAX_PLAYS): Problem[] {
  const out: Problem[] = [];
  const ids = new Set<string>();
  for (const s of book.stories) {
    for (const n of s.nodes) {
      if (ids.has(n.id)) out.push({ where: n.id, what: '格代號重複' });
      ids.add(n.id);
    }
  }
  for (const s of book.stories) {
    for (const n of s.nodes) out.push(...checkNode(n, law, codes, s.chapter));
    out.push(...checkText(s.chapter.id, [s.chapter.title, s.chapter.brief, s.chapter.path?.note ?? '', s.chapter.path?.go ?? '', ...Object.values(s.chapter.titles ?? {})].join('\n')));
    const { after, order, route } = s.chapter;
    const before = book.stories.find((x) => x.chapter.id === after)?.chapter;
    if (after && !before) out.push({ where: s.chapter.id, what: `after 指到不存在的章：${after}` });
    if (before && (before.order >= order || (before.route && before.route !== route))) out.push({ where: s.chapter.id, what: `不能接在 ${after} 後面` });
    if (route && !s.chapter.path) out.push({ where: s.chapter.id, what: '只屬於一條路線的章要寫 path' });
    if (route === 'citizen') for (const n of s.nodes) out.push(...checkNames(n));
    if (Boolean(s.chapter.ending) !== Boolean(s.ending)) out.push({ where: s.chapter.id, what: '最後一章要同時有 ending: true 和結局頁的文字' });
    if (s.ending) {
      const { truth, match, close } = s.ending;
      for (const t of [close, ...match.map((m) => m.text), ...Object.values(truth).flatMap((x) => [x.title, ...x.body])]) out.push(...checkText('結局頁', t));
      for (const r of s.ending.record ?? []) for (const t of [r.who, r.said]) out.push(...checkText('筆錄對照', t));
      if (JSON.stringify(match.at(-1)?.if) !== '{}') out.push({ where: '結局頁', what: 'match 的最後一條不能有條件' });
    }
    for (const d of s.docs) for (const t of [d.title, ...(typeof d.mark === 'string' ? [d.mark] : (d.mark ?? []).map((m) => m.text)), ...d.body.map((b) => (typeof b === 'string' ? b : b.text))]) out.push(...checkText(`文件 ${d.id}`, t));
  }
  const links = book.stories.flatMap((s) => [...checkLinks(s), ...checkWalks(s), ...s.nodes.flatMap(checkWidget)]);
  out.push(...links);
  // 連結有錯時玩不起來，先修好再說
  if (!links.length) {
    const ends = new Map<string, State[]>(); // 每一章結束時的狀態，下一章從這裡接
    for (const s of book.stories) out.push(...playMany(book, s, most, ends));
  }
  return out;
}

/** 國民法官和候選人只用代號，不能出現姓名（ENGINE G7，P8a） */
function checkNames(n: Node): Problem[] {
  const words = [n.text, ...(n.choices ?? []).flatMap((c) => [c.text, c.why])];
  if (/^(citizen|reserve|candidate)_/.test(n.who ?? '')) words.push(person(n.who!).plate);
  return words.some((t) => t && /我叫|我姓|名叫|[號]，?[\u4e00-\u9fff]{1,3}(先生|小姐|女士)/.test(t)) ? [{ where: n.id, what: '國民法官和候選人不能出現姓名' }] : [];
}

function checkNode(n: Node, law: LawText, codes: ReadonlySet<string>, { me, start: first }: Chapter): Problem[] {
  const out: Problem[] = [];
  const bad = (what: string, where = n.id) => out.push({ where, what });
  const text = (t: string | undefined, max: number, where: string) => {
    if (!t) return;
    out.push(...checkText(where, t));
    if (t.includes('{')) return; // 換好以後的字數在隨機玩時檢查
    if (textLength(t) > max) bad(`${textLength(t)} 字，超過 ${max} 字`, where);
  };
  const cite = (refs: string[] | undefined, where: string) => { for (const r of refs ?? []) { const p = lawProblem(r, law); if (p) bad(p, where); } };
  const effects = (list: Effect[] | undefined) => { for (const e of list ?? []) { text(e.log, NODE_MAX, `${n.id} 紀錄`); if (e.run && !run[e.run]) bad(`沒有這個計算：${e.run}`); } };

  text(n.text, NODE_MAX, n.id);
  text(n.step, NODE_MAX, n.id);
  if (n.native !== undefined && (!n.native.trim() || !n.who || !n.text)) bad('native 要有說話的人和國語傳譯');
  cite(n.law, n.id);
  effects(n.set);
  if (n.choices && n.branch) bad('有選項的格不能寫 branch，分歧寫在選項的 next');
  if (n.widget && !n.choices) bad('有 widget 就要有 choices');
  if (n.choices) {
    if (n.choices.every((c) => c.hidden)) bad('全部的選項都是 hidden');
    if (new Set(n.choices.map((c) => c.id)).size !== n.choices.length) bad('選項代號重複');
    if (n.who && !n.widget && n.cam === 'bench' && n.who !== me) bad('別人說話又有選項時，要用近景鏡位');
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
  for (const c of n.stage ?? []) {
    if (('clear' in c || 'audience' in c) && !n.fade && n.id !== first) bad('clear、audience 只能用在有 fade 的格');
    if ('audience' in c && !(Number.isInteger(c.audience) && c.audience >= 0 && c.audience <= 6)) bad(`旁聽人數要是 0～6：${c.audience}`);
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

/** 特殊互動的資料：指到的格、選項、卡片都要存在 */
function checkWidget(n: Node): Problem[] {
  const out: Problem[] = [];
  const bad = (what: string) => out.push({ where: n.id, what });
  const w = n.widget;
  const ids = (n.choices ?? []).map((c) => c.id);
  const words = (list: string[]) => { for (const t of list) out.push(...checkText(n.id, t)); };
  if (w?.kind === 'warrant') {
    words([w.form.title, ...w.form.head.flat(), ...w.form.rows.flatMap((r) => [r.label, r.ask, ...Object.values(r.mark)])]);
    const row = w.form.rows.find((r) => r.node === n.id);
    if (!row) bad('聲請書裡沒有這一格的列');
    else {
      for (const id of ids) if (!row.mark[id]) bad(`聲請書沒有寫選項 ${id} 要批什麼字`);
      if (JSON.stringify(row.if) !== JSON.stringify(n.if)) bad('這一列的 if 和這一格的 if 不一樣');
    }
  }
  if (w?.kind === 'clock') {
    words([w.done.ok, w.done.late, ...w.rows.map((r) => r.text)]);
    w.rows.forEach((r, i) => {
      if (!(r.from < r.to)) bad(`時段的先後不對：${r.from}`);
      if (i && w.rows[i - 1]!.to !== r.from) bad(`時段沒有相連：${r.from}`);
    });
    for (const to of Object.values(w.to)) if (!ids.includes(to)) bad(`to 指的選項不存在：${to}`);
    for (const id of ids) if (!Object.values(w.to).includes(id)) bad(`沒有結果會選到 ${id}`);
  }
  if (w?.kind === 'cards') {
    words([w.done, ...(w.tags ?? []), ...w.cards.map((c) => c.text)]);
    if (w.tags && w.tags.length !== 2) bad('tags 要剛好兩個');
    const cards = w.cards.map((c) => c.id);
    for (const r of w.rules) {
      if (!ids.includes(r.to)) bad(`規則指的選項不存在：${r.to}`);
      for (const id of [...(r.has ?? []), ...(r.lacks ?? []), ...(r.fewer?.[1] ?? [])]) if (!cards.includes(id)) bad(`規則指的卡不存在：${id}`);
      if (r.fewer && r.fewer[0] > r.fewer[1].length) bad(`fewer 的數字超過它列的卡數：${r.fewer[0]}`);
    }
    const last = w.rules.at(-1);
    if (!last || last.if || last.has || last.lacks || last.fewer) bad('最後一條規則不能有條件');
    for (const id of ids) if (!w.rules.some((r) => r.to === id)) bad(`沒有規則會選到 ${id}`);
  }
  return out;
}

/** 進出法庭用的門和位子，走位表都要有 */
function checkWalks(s: Story): Problem[] {
  const out: Problem[] = [];
  const seats = new Map<RoleId, Set<SeatId>>();
  const sit = (role: RoleId, seat: SeatId) => seats.set(role, (seats.get(role) ?? new Set()).add(seat));
  for (const [role, seat] of Object.entries(s.chapter.cast)) if (seat) sit(role as RoleId, seat);
  for (const n of s.nodes) for (const c of n.stage ?? []) if ('seat' in c) { if (!/^(pr|st|ch|jv)[A-Z]/.test(c.seat)) if (!('put' in c && c.put === 'defendant' && c.seat === 'deskLeft')) sit('enter' in c ? c.enter : c.put, c.seat); } // 監獄、詢問室不用走位；沈柏舟無罪以後去辦公室，也不用走法庭的門
  const need = (n: Node, role: RoleId, door: DoorId, list: Iterable<SeatId>) => { for (const seat of list) if (!ROUTES[door][seat]) out.push({ where: n.id, what: `走位表沒有 ${role} 從 ${door} 到 ${seat} 的路線` }); };
  for (const n of s.nodes) for (const c of n.stage ?? []) {
    if ('enter' in c) need(n, c.enter, c.door, [c.seat]);
    if ('exit' in c) need(n, c.exit, c.door, seats.get(c.exit) ?? []);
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

/** 最後一章結束時：罪名、刑度、變更罪名的告知都對得起來 */
const decided = (s: State): string[] => {
  const { verdict: v, sentence: p = {} } = s;
  if (!v?.luo || !v.he) return ['沒有定罪名'];
  const told = test({ any: [{ flag: 'f.j5.cured' }, { flag: 'notice.lesser' }] }, s) || s.errors.some((e) => e.code === 'ERR_CHARGE_NO_NOTICE');
  return [
    ...(['luo', 'he'] as const).flatMap((who) => ((v[who] === 'none') === (p[who] === undefined) ? [] : [`${who} 的罪名和刑度對不起來`])),
    ...(test({ flag: 'f.j5.changed' }, s) && !told ? ['變更罪名，沒有補告知也沒有記錯誤'] : []),
  ];
};

/** 後面的章節要用到的結果，不論怎麼玩都要定案 */
const ENDINGS: Record<string, (s: State) => string[]> = {
  J2: (s) => [
    ...(s.route ? [] : ['沒有決定路線']),
    ...Object.entries(s.ev).flatMap(([id, e]) => (typeof e.admitted === 'boolean' ? [] : [`${id} 的證據能力沒有定案`])),
    ...(test({ flag: 'f.j2.join' }, s) ? [] : ['羅以恩不是訴訟參與人']),
  ],
  J3: (s) => (test({ flag: 'f.j3.next' }, s) ? [] : ['沒有定下次期日']),
  J4: (s) => [
    ...Object.entries({ sentence: '定宣判期日', asked: '訊問被告', pen: '調查科刑資料', argued: '辯論', sargued: '科刑辯論' }).flatMap(([flag, what]) => (test({ flag: `f.j4.${flag}` }, s) ? [] : [`沒有${what}`])),
    ...Object.entries(s.ev).flatMap(([id, e]) => (e.admitted === e.investigated || (id === 'E12' && e.admitted) ? [] : [`${id} ${e.admitted ? '准許了卻沒有調查' : '沒有證據能力卻調查了'}`])),
  ],
  J5: decided,
  K5: decided,
  F6: (s) => [...decided(s), ...(test({ flag: 'f.j5.up' }, s) ? [] : ['沒有上級審的結果'])],
  D6: (s) => [...decided(s), ...(test({ flag: 'f.j5.up' }, s) ? [] : ['沒有上級審的結果'])],
  A6: (s) => [...decided(s), ...(test({ flag: 'f.a6.end' }, s) ? [] : ['沒有判決確定後的結果'])],
  H6: (s) => decided(s),
  G6: (s) => [...decided(s), ...(test({ flag: 'f.a6.end' }, s) ? [] : ['沒有判決確定後的結果'])],
};

/** 表決板上寫了幾個人：「1～3 號、5 號、葉沛琪」是五個 */
export const heads = (text: string): number => text.split('、').reduce((n, x) => {
  const [, from, to] = /^(\d)～(\d)/.exec(x) ?? [];
  return n + (from ? Number(to) - Number(from) + 1 : x ? 1 : 0);
}, 0);

/** 表決板的列數和票數（ENGINE G7）。三位法官一人一列；九個人意見相同的合成一列。voted＝玩家已經表決 */
export function boardProblems(state: State, id: VoteId, voted: boolean): string[] {
  const { rows } = board(state, id);
  const out: string[] = [];
  if (state.route === 'citizen') {
    const votes = rows.reduce((n, r) => n + heads(r.text), 0);
    const all = voted || rows.some((r) => r.text.includes('你')) ? 9 : 8;
    if (rows.length < 1 || rows.length > 5) out.push(`九個人的表決板要有一到五列：${rows.length}`);
    if (votes !== all) out.push(`表決板的票加起來要是 ${all}：${votes}`);
  } else if (rows.length !== 3) out.push(`表決板要有三列：${rows.length}`);
  if (voted && id !== 'death' && rows.filter((r) => r.hit).length !== 1) out.push('表決板要剛好有一列標出過半數');
  return out;
}

/** 換好 {路徑} 之後的文字、日期和表決板（ENGINE G7，P7） */
function checkFilled(step: Step, s: Story, report: (where: string, what: string) => void) {
  const { state } = step.game;
  const node = step.node!;
  const words = (t: string, where = node.id) => { if (/[{}]|undefined|NaN/.test(t)) report(where, `文字沒有換好：${t}`); };
  if (node.text) {
    words(node.text);
    if (textLength(node.text) > NODE_MAX) report(node.id, `換好之後 ${textLength(node.text)} 字，超過 ${NODE_MAX} 字`);
  }
  if (!/^\d{4}-\d\d-\d\d( \d\d:\d\d)?$/.test(state.view.date)) report(node.id, `日期格式不對：${state.view.date}`);
  for (const d of visibleDocs(s, state)) for (const t of docBody(d, state)) words(t, `文件 ${d.id}`);
  const w = node.widget;
  if (w?.kind === 'warrant') for (const [, t] of w.form.head) words(fill(t, state));
  for (const id of [node.board, w?.kind === 'vote' ? w.of : undefined]) {
    if (!id) continue;
    const { title, rows } = board(state, id);
    for (const t of [title, ...rows.flatMap((r) => [r.name, r.text, r.sum ?? ''])]) words(t);
    for (const what of boardProblems(state, id, id === node.board)) report(node.id, what);
  }
}

/** 隨機玩很多次：都要走得到 END，每一格都要出現過，每一份文件、每一行有條件的文字也是；說話的人要在場、看得到臉 */
function playMany(book: Book, s: Story, most: number, ends: Map<string, State[]>): Problem[] {
  const random = seeded(20261224);
  const found = new Map<string, Problem>();
  const seen = new Set<string>();
  const want = new Map<string, string>(s.nodes.map((n) => [n.id, n.id]));
  for (const d of s.docs) {
    want.set(d.id, `文件 ${d.id}`);
    d.body.forEach((t, i) => { if (typeof t !== 'string' && !NEVER.has(`${d.id}#${i}`) && !NEVER_IN[s.chapter.id]?.includes(`${d.id}#${i}`)) want.set(`${d.id}#${i}`, `文件 ${d.id} 第 ${i + 1} 段`); });
    if (Array.isArray(d.mark)) d.mark.forEach((_, i) => want.set(`${d.id}!${i}`, `文件 ${d.id} 第 ${i + 1} 個註記`));
  }
  const report = (where: string, what: string) => found.set(`${where}${what}`, { where, what });
  // 有前一章的，一半從前一章的結果接著玩，一半從預設狀態開始
  const before = ends.get(s.chapter.after ?? '') ?? [];
  const mine: State[] = [];
  ends.set(s.chapter.id, mine);
  let plays = 0;
  for (; plays < PLAYS || (plays < most && [...want.keys()].some((k) => !seen.has(k))); plays++) {
    if (plays === SEEK_AT) for (const n of s.nodes) {
      if (seen.has(n.id)) continue;
      let step: Step | undefined;
      try { step = walkTo(book, n.id, SEEK_PLAYS); } catch { /* 劇本有錯，隨機玩時會回報 */ }
      if (!step) continue;
      for (const id of step.entered) seen.add(id);
      if (step.node) { checkSight(step, step.node, s, report); checkFilled(step, s, report); checkThings(step, step.node, report); }
    }
    let last = s.chapter.start;
    try {
      let scene: SceneId | undefined;
      const carry = plays % 2 ? before[Math.floor(random() * before.length)] : undefined;
      let step: Step = start(book, s.chapter.id, { random, ...(carry && { carry }) });
      if (!fits(s.chapter, step.game.state)) report(s.chapter.id, '套用 path.set 之後，path.if 還是不成立');
      for (let n = 0; ; n++) {
        for (const id of step.entered) seen.add(id);
        if (!step.node) { for (const what of ENDINGS[s.chapter.id]?.(step.game.state) ?? []) report(last, `這一章結束時${what}`); mine.push(step.game.state); break; }
        last = step.node.id;
        if (n >= MAX_STEPS) { report(last, `走了 ${MAX_STEPS} 格還沒結束`); break; }
        checkSight(step, step.node, s, report);
        checkFilled(step, s, report);
        checkThings(step, step.node, report);
        if (step.node.choices && !visibleChoices(step.node, step.game.state).length) report(step.node.id, '看不到任何選項');
        for (const id of step.entered) {
          const n = book.node(id);
          if (scene && n.scene && n.scene !== scene && !n.fade) report(id, '換場景要有 fade');
          scene = n.scene ?? scene;
        }
        const { state } = step.game;
        for (const d of visibleDocs(s, state)) {
          seen.add(d.id);
          d.body.forEach((t, i) => { if (typeof t !== 'string' && test(t.if, state)) seen.add(`${d.id}#${i}`); });
          if (Array.isArray(d.mark)) { const i = d.mark.findIndex((m) => test(m.if, state)); if (i >= 0) seen.add(`${d.id}!${i}`); }
          if (!docBody(d, state).length) report(step.node.id, `文件 ${d.id} 變成空白`);
        }
        const options = moves(step.node, step.game.state);
        const pick = options[Math.floor(random() * options.length)]!;
        step = pick === null ? next(book, step.game) : choose(book, step.game, pick);
      }
    } catch (e) {
      report(last, e instanceof Error ? e.message : String(e));
    }
  }
  for (const [k, name] of want) if (!seen.has(k)) report(name, `玩了 ${plays} 次都沒有出現過，條件可能永遠不成立`);
  return [...found.values()];
}

function checkSight(step: Step, node: Node, s: Story, report: (where: string, what: string) => void) {
  const { view } = step.game.state;
  const place = PLACES[view.scene];
  if (!place) report(node.id, `還沒有這個場景：${view.scene}`);
  else {
    if (!place.cams.includes(view.cam)) report(node.id, `${view.scene} 沒有鏡位 ${view.cam}`);
    for (const [role, seat] of Object.entries(view.seats)) if (seat && !place.seats.includes(seat)) report(node.id, `${view.scene} 沒有 ${role} 的位子 ${seat}`);
  }
  for (const role of Object.keys(node.anim ?? {}) as (keyof NonNullable<Node['anim']>)[]) {
    if (node.stage?.some((c) => ('exit' in c && c.exit === role) || ('remove' in c && c.remove === role))) continue; // 正要離場
    if (!(role in view.posture)) report(node.id, `anim 裡的 ${role} 不在場`);
    else if (node.anim![role] === 'sit' && homePosture(view.seats[role]) === 'stand') report(node.id, `${role} 的位子沒有椅子，不能坐`);
  }
  const { who } = node;
  if (!who || node.voice || who === s.chapter.me || LOOKS[view.cam]) return;
  if (who.startsWith('citizen_') && !view.seats[who]) {
    if (!(who in view.posture)) report(node.id, `${who} 不在場`);
    else if (view.cam !== 'audience') report(node.id, `鏡位 ${view.cam} 看不到旁聽人`);
    return;
  }
  const seat = view.seats[who];
  if (!seat) report(node.id, `說話的 ${who} 不在場`);
  else if (!SEES[view.cam].includes(seat)) report(node.id, `鏡位 ${view.cam} 看不到說話的 ${who}`);
}

/** 物件（ENGINE G7，P7b）：東西要有人拿、有地方放；文字寫到的東西畫面上要有 */
export function checkThings(step: Step, node: Node, report: (where: string, what: string) => void) {
  const { view } = step.game.state;
  const { held, items, screen, cam, scene } = view;
  for (const who of Object.keys(held) as RoleId[]) if (!(who in view.posture)) report(node.id, `拿著 ${held[who]} 的 ${who} 不在場`);
  const spots = (SPOTS as Partial<Record<SceneId, object>>)[scene] ?? {};
  for (const at of Object.keys(items)) if (!(at in spots)) report(node.id, `${scene} 沒有可以放東西的 ${at}`);
  if (screen && (scene === 'office' || scene === 'deliberation')) report(node.id, `${scene} 沒有螢幕`);
  if (SCREEN_CAMS.includes(cam) && !screen) report(node.id, `鏡位 ${cam} 拍到關著的螢幕`);
  const need = LOOKS[cam];
  if (need?.length && !need.some((at) => items[at])) report(node.id, `鏡位 ${cam} 拍不到東西`);
  if (cam === 'crowd' && !Object.keys(view.posture).some((id) => id.startsWith('citizen_'))) report(node.id, '鏡位 crowd 拍不到旁聽人');
  if (cam === 'cCrowd' && !Object.values(view.seats).some((s) => s?.startsWith('guest'))) report(node.id, '鏡位 cCrowd 拍不到旁聽人');
  const text = node.text ?? '';
  if (/戴著手銬|手銬碰到桌面/.test(text) && held.defendant !== 'cuffs') report(node.id, '文字說戴著手銬，被告手上沒有');
  // 走過去不停的格沒有文字，只要看停下來的這一格
  if (/解開手銬/.test(text) && (!node.who || node.who === 'presiding') && held.defendant === 'cuffs') report(node.id, '文字說解開手銬，被告還戴著');
  if (/朗讀[^，。]*結文/.test(text)) {
    const reader = (Object.keys(view.seats) as RoleId[]).find((id) => view.seats[id] === (view.scene === 'inquiryWitness' ? 'inqDefendant' : 'witness'));
    if (!reader || held[reader] !== 'paper') report(node.id, '朗讀結文的人手上沒有紙');
  }
}
