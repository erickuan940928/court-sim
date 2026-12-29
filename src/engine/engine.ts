// 播放劇本（ENGINE G2、G3、G8）。純程式：輸入「開始、下一格、選了哪個」，輸出新的狀態和要顯示的內容。
import { apply, fill, freshState, homePosture, isMood, isPosture, JUDGES, staysSeated, test, type State } from './state.ts';
import type { Chapter, Choice, Doc, Effect, Ending, Node, RoleId, SceneId, StageCue } from './types.ts';

/** ending：最後一章才有，結局頁的文字 */
export interface Story { chapter: Chapter; nodes: Node[]; docs: Doc[]; ending?: Ending }
export interface Line { kind: 'say' | 'narrate' | 'act' | 'ruling' | 'note'; who?: RoleId; text: string }
/** 可以整個存起來的進度。node 是 'END' 表示這一章結束。
 *  docs 是文件版本依出現的先後，seen 是看過的版本；內容變了就算新的一份 */
export interface Game { chapter: string; node: string; state: State; log: Line[]; docs: string[]; seen: string[] }
export type Gesture = { gesture: 'nod' | 'shake' | 'read'; who: RoleId };
export type Cue = StageCue | Gesture;
/** 走了一步的結果。cues 是這一步要演的過場，讀檔時是空的 */
export interface Step { game: Game; node: Node | null; cues: Cue[]; fade: boolean; entered: string[] }

const COURTROOMS: readonly SceneId[] = ['court', 'courtCitizen', 'detentionCourt'];
const LIMIT = 2000;

export class Book {
  readonly stories: Story[];
  private readonly index = new Map<string, { story: Story; node: Node }>();
  constructor(stories: Story[]) {
    this.stories = [...stories].sort((a, b) => a.chapter.order - b.chapter.order);
    for (const story of stories) for (const node of story.nodes) this.index.set(node.id, { story, node });
  }
  story(chapter: string): Story {
    const s = this.stories.find((x) => x.chapter.id === chapter);
    if (!s) throw new Error(`沒有這一章：${chapter}`);
    return s;
  }
  node(id: string): Node {
    const n = this.index.get(id)?.node;
    if (!n) throw new Error(`沒有這一格：${id}`);
    return n;
  }
  storyOf(id: string): Story | undefined { return this.index.get(id)?.story; }
}

/** 每次開始一章都重抽。亂數是 0 時得到 0，測試與開發頁就照劇本的順序 */
export const drawSeed = (random: () => number): number => Math.floor(random() * 2 ** 32);

/** 新的一局抽兩張變化（P16a、P16b，CASE C42、C43）。亂數是 0 時不抽，測試與開發頁和以前一樣。
 *  外套在書記官線、國民法官線不能用；帳冊在書記官線沒有戲，在被告線由玩家自己決定下落。
 *  再多抽一張備用：外套後來不能用、法官沒有傳高啟仁，就改用它 */
const DECK = ['cai', 'ruan', 'gao', 'coat', 'book', 'lane'];
const NOT: Record<string, string[]> = { clerk: ['coat', 'book'], juror: ['coat'], defendant: ['book'] };
export function drawDeck(random: () => number, line = ''): Record<string, true | string> {
  const pool = DECK.filter((id) => !NOT[line]?.includes(id)), pick = () => { const r = random(); return r === 0 ? '' : pool.splice(Math.min(pool.length - 1, Math.floor(r * pool.length)), 1)[0]!; };
  const two = [pick(), pick()]; if (two.includes('')) return {};
  const spare = pick(); return { ...Object.fromEntries(DECK.filter((id) => two.includes(id)).map((id) => [id, true as const])), ...(spare && { spare }) };
}

/** 開始一章。carry 是上一章結束時的狀態；沒有就從預設狀態開始 */
export function start(book: Book, id: string, o: { carry?: State; random?: () => number; last?: unknown; deck?: object } = {}): Step {
  const { chapter } = book.story(id);
  const random = o.random ?? Math.random;
  const log: Line[] = [];
  const state = o.carry ? structuredClone(o.carry) : freshState((['A', 'B', 'C'] as const)[Math.floor(random() * 3)]!);
  state.seed = drawSeed(random);
  const say = (text: string) => log.push({ kind: 'note', text });
  // 從頭開始的一局才抽；和上一局一樣就重抽
  if (!o.carry && !chapter.after && chapter.order > 0 && !chapter.case) { const line = chapter.line ?? '', key = (d: unknown) => DECK.filter((id) => (d as Record<string, unknown>)?.[id]).join(); let deck = drawDeck(random, line); for (let i = 0; i < 9 && o.last && key(deck) === key(o.last); i++) deck = drawDeck(random, line); state.f['deck'] = deck; }
  if (!o.carry) apply(chapter.init, state, say);
  if (o.deck) state.f['deck'] = { ...o.deck }; // 測試和開發頁指定變化用
  if (!fits(chapter, state)) apply(chapter.path!.set, state, say);
  const { view } = state;
  Object.assign(view, { date: chapter.date, light: 'day', seats: { ...chapter.cast }, posture: {}, mood: {}, held: {}, items: {} });
  delete view.screen; delete view.record;
  state.stance = { fixed: {}, quiet: {} };
  for (const role of Object.keys(chapter.cast) as RoleId[]) view.posture[role] = homePosture(chapter.cast[role]);
  for (let i = 1; i <= chapter.audience; i++) view.posture[`citizen_${i}`] = 'sit';
  return enter(book, { chapter: id, node: chapter.start, state, log, docs: [], seen: [] }, chapter.start);
}

/** 這一章是不是給這條路線的。沒有寫 path 就是都可以 */
export const fits = (chapter: Chapter, state: State): boolean => !chapter.path || test(chapter.path.if, state);
/** 上一章：看 after，不看 order（ENGINE G8 第 24 點） */
export const chapterBefore = (book: Book, chapter: Chapter): Story | undefined => book.stories.find((s) => s.chapter.id === chapter.after);
/** 檢討頁的下一章。note 有值表示要改走另一條路線：先顯示說明，按鈕的字用 go（ENGINE G8 第 16、24 點） */
export function chapterAfter(book: Book, game: Game): { chapter: Chapter; go: string; note?: string } | undefined {
  const { id, after } = book.story(game.chapter).chapter;
  const chapters = book.stories.map((s) => s.chapter);
  const match = chapters.find((c) => c.after === id && fits(c, game.state));
  if (match) return { chapter: match, go: `下一章：${match.title}` };
  const other = chapters.find((c) => c.id !== id && !fits(c, game.state) && (c.after === id || (after !== undefined && c.after === after)));
  return other && { chapter: other, go: other.path!.go, note: other.path!.note };
}

/** 紀錄寫好就不會再改，只複製清單，不必每走一格都把整份紀錄複製一次 */
const copy = (g: Game): Game => ({ ...g, state: structuredClone(g.state), log: [...g.log], docs: [...g.docs], seen: [...g.seen] });

/** 沒有選項的格，按「繼續」 */
export function next(book: Book, game: Game): Step {
  const node = book.node(game.node);
  if (node.choices) throw new Error(`${node.id} 要先選一個選項`);
  return enter(book, copy(game), exitOf(node, game.state));
}

/** 選了一個選項。逾時也走這裡，choice 是 widget.late */
export function choose(book: Book, game: Game, id: string, extra: Effect[] = []): Step {
  const node = book.node(game.node);
  const choice = node.choices?.find((c) => c.id === id);
  if (!choice || (choice.if && !test(choice.if, game.state))) throw new Error(`${node.id} 沒有選項 ${id}`);
  const g = copy(game);
  const note = extra.flatMap((e) => e.log ?? []).join('');
  g.state.choices.push({ node: node.id, choice: id, verdict: choice.verdict, step: g.state.view.step, date: g.state.view.date, ...(note && { note }) });
  if (choice.err) g.state.errors.push({ code: choice.err, node: node.id, note: choice.why });
  g.log.push({ kind: node.widget?.kind === 'objection' ? 'ruling' : 'act', who: book.story(g.chapter).chapter.me, text: choice.text });
  apply([...(choice.set ?? []), ...extra], g.state, (text) => g.log.push({ kind: 'note', text }));
  return enter(book, g, choice.next);
}

/** 文字和日期裡的 {路徑} 換成現在的值 */
const filled = (node: Node, state: State): Node =>
  ({ ...node, ...(node.text !== undefined && { text: fill(node.text, state) }), ...(node.date !== undefined && { date: fill(node.date, state) }) });

/** 讀檔：只顯示，不重做這一格的動作 */
export function resume(book: Book, game: Game): Step {
  return { game, node: game.node === 'END' ? null : filled(book.node(game.node), game.state), cues: [], fade: false, entered: [] };
}

/** 畫面上看得到的選項 */
export const visibleChoices = (node: Node, state: State): Choice[] =>
  (node.choices ?? []).filter((c) => !c.hidden && (!c.if || test(c.if, state)));

/** 玩家的角色依法看得到、而且已經出現的文件 */
export const visibleDocs = (story: Story, state: State): Doc[] =>
  story.docs.filter((d) => d.for.includes(story.chapter.me) && (!d.if || test(d.if, state)));

/** 這份文件現在顯示哪幾段 */
export const docBody = (d: Doc, state: State): string[] =>
  d.body.flatMap((t) => (typeof t === 'string' ? [t] : test(t.if, state) ? [t.text] : [])).map((t) => fill(t, state));
/** 紅字註記。有條件的顯示第一個成立的 */
export const docMark = (d: Doc, state: State): string | undefined =>
  typeof d.mark === 'string' ? d.mark : d.mark?.find((m) => test(m.if, state))?.text;
/** 文件的版本：有條件的段落或註記變了，就是新的一份 */
export function docKey(d: Doc, state: State): string {
  const mark = Array.isArray(d.mark) ? d.mark.findIndex((m) => test(m.if, state)) : -1;
  return `${d.id}:${d.body.flatMap((t, i) => (typeof t === 'string' || !test(t.if, state) ? [] : [i])).join('.')}${mark < 0 ? '' : `!${mark}`}`;
}
export const unread = (story: Story, game: Game): Doc[] => visibleDocs(story, game.state).filter((d) => !game.seen.includes(docKey(d, game.state)));
/** 最後出現的那一份 */
export function newestDoc(story: Story, game: Game): Doc | undefined {
  const order = (d: Doc) => game.docs.indexOf(docKey(d, game.state));
  return visibleDocs(story, game.state).reduce<Doc | undefined>((a, d) => (a && order(a) > order(d) ? a : d), undefined);
}
export function markSeen(game: Game, d: Doc) {
  const key = docKey(d, game.state);
  if (!game.seen.includes(key)) game.seen.push(key);
}

/** 這一章會用到的場景 */
export const scenesIn = (story: Story): SceneId[] => [...new Set(story.nodes.flatMap((n) => (n.scene ? [n.scene] : [])))];

/** 這一章會出現的所有人，包含旁聽人；一次載好 */
export function rolesIn(story: Story): RoleId[] {
  const out = new Set(Object.keys(story.chapter.cast) as RoleId[]);
  for (let i = 1; i <= story.chapter.audience; i++) out.add(`citizen_${i}`);
  for (const n of story.nodes) for (const c of n.stage ?? []) {
    if ('enter' in c) out.add(c.enter);
    if ('put' in c) out.add(c.put);
    if ('lay' in c && c.lay === 'lying') out.add('defendant');   // 被告線：他自己不在畫面裡，刑場才看得到（P13f）
    if ('audience' in c) for (let i = 1; i <= c.audience; i++) out.add(`citizen_${i}` as RoleId);
  }
  return [...out];
}

function exitOf(node: Node, state: State): string {
  const to = node.branch?.find((b) => test(b.if, state))?.to ?? node.next;
  if (!to) throw new Error(`${node.id} 沒有下一格`);
  return to;
}

/** 走到下一個要停下來的格。會直接改 game */
function enter(book: Book, game: Game, first: string): Step {
  const { state, log } = game;
  const me = book.story(game.chapter).chapter.me;
  const cues: Cue[] = [];
  const entered: string[] = [];
  let fade = false;
  let id = first;
  for (let i = 0; i < LIMIT; i++) {
    game.node = id;
    if (id === 'END') return { game, node: null, cues, fade, entered };
    const raw = book.node(id);
    if (raw.if && !test(raw.if, state)) {
      if (!raw.next) throw new Error(`${raw.id} 沒有下一格`);
      id = raw.next;
      continue;
    }
    entered.push(id);
    apply(raw.set, state, (text) => log.push({ kind: 'note', text }));
    const node = filled(raw, state); // set 算完才換
    direct(node, state, cues);
    fade ||= node.fade === true;
    if (node.text) log.push(node.who ? { kind: 'say', who: node.who, text: node.text } : { kind: 'narrate', text: node.text });
    if (node.widget?.kind === 'objection' && node.widget.reply) log.push({ kind: 'say', who: node.widget.ask.who, text: node.widget.reply });
    if (node.text || node.choices) {
      posture(node, state, me);
      for (const d of visibleDocs(book.story(game.chapter), state)) {
        const key = docKey(d, state);
        if (!game.docs.includes(key)) game.docs.push(key);
      }
      return { game, node, cues, fade, entered };
    }
    id = exitOf(node, state);
  }
  throw new Error(`${first} 之後一直停不下來`);
}

/** 套用 stage、anim、cam、step、date。東西只記在 view，不放進 cues：3D 比對前後兩個 view 來增減 */
function direct(node: Node, state: State, cues: Cue[]) {
  const { view, stance } = state;
  const forget = (role: RoleId) => { for (const bag of [view.seats, view.posture, view.mood, view.held, stance.fixed, stance.quiet]) delete bag[role]; };
  if (node.fade) { view.items = {}; delete view.screen; } // 換場、跳時間，桌面先收乾淨
  for (const cue of node.stage ?? []) {
    if ('hold' in cue) { if (cue.hold) view.held[cue.who] = cue.hold; else delete view.held[cue.who]; continue; }
    if ('lay' in cue) { if (cue.lay) view.items[cue.at] = cue.lay; else delete view.items[cue.at]; continue; }
    if ('screen' in cue) { if (cue.screen) view.screen = cue.screen; else delete view.screen; continue; }
    if ('write' in cue) { if (cue.write === null) delete view.record; else view.record = [...(view.record ?? []).slice(0, cue.over ? -1 : undefined), fill(cue.write, state)].slice(-6); continue; }
    if ('clear' in cue) {
      for (const role of Object.keys(view.posture) as RoleId[]) forget(role);
      cues.length = 0; // 這一步之前還沒演的走位也不用演了
    }
    cues.push(cue);
    if ('audience' in cue) for (let i = 1; i <= 6; i++) {
      const role = `citizen_${i}` as RoleId;
      forget(role);
      if (i <= cue.audience) view.posture[role] = 'sit';
    }
    if ('enter' in cue || 'put' in cue) {
      const role = 'enter' in cue ? cue.enter : cue.put;
      forget(role);
      view.seats[role] = cue.seat;
      view.posture[role] = homePosture(cue.seat);
    } else if ('exit' in cue) forget(cue.exit);
    else if ('remove' in cue) forget(cue.remove);
    else if ('all' in cue) {
      for (const role of Object.keys(view.posture) as RoleId[]) {
        if (JUDGES.includes(role) || stance.fixed[role]) continue;
        view.posture[role] = cue.all === 'stand' ? 'stand' : homePosture(view.seats[role]);
        delete stance.quiet[role];
      }
    }
  }
  for (const role of Object.keys(node.anim ?? {}) as RoleId[]) {
    const a = node.anim![role]!;
    if (!(role in view.posture)) continue;
    if (isPosture(a)) {
      if (a === 'sit' && homePosture(view.seats[role]) === 'stand') continue; // 沒有椅子
      view.posture[role] = stance.fixed[role] = a;
      delete stance.quiet[role];
    } else if (isMood(a)) {
      if (a === 'calm') delete view.mood[role];
      else view.mood[role] = a;
    } else cues.push({ gesture: a, who: role });
  }
  for (const key of ['scene', 'cam', 'step', 'date', 'light'] as const) if (node[key] !== undefined) Object.assign(view, { [key]: node[key] });
}

/** 說話的人自動起立；連續兩格沒輪到他說話就坐下。法官、國民法官除外，劇本用 anim 指定過的也除外 */
function posture(node: Node, state: State, me: RoleId) {
  const { view, stance } = state;
  const who = node.voice ? undefined : node.who;
  for (const role of Object.keys(stance.quiet) as RoleId[]) {
    if (role === who) stance.quiet[role] = 0;
    else if (++stance.quiet[role]! >= 2) {
      view.posture[role] = 'sit';
      delete stance.quiet[role];
    }
  }
  if (!who || !COURTROOMS.includes(view.scene) || staysSeated(who, view.seats[who]) || stance.fixed[who] || view.posture[who] !== 'sit') return;
  if (who === me && !view.seats[who]) return;
  view.posture[who] = 'stand';
  stance.quiet[who] = 0;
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

/** 試玩時選哪個：loose 是亂選的機率，其他時候選妥適的；沒有妥適的就亂選 */
function wander({ node, game }: Step, random: () => number, loose: number): string | null {
  const all = moves(node!, game.state);
  const good = random() < loose ? [] : all.filter((id) => node!.choices?.find((c) => c.id === id)?.verdict === 'ok');
  const from = good.length ? good : all;
  return from[Math.floor(random() * from.length)]!;
}
const LOOSE = [1, 0.15, 0.4, 0];

const EVERY = { cai: true, ruan: true, gao: true, coat: true, book: true, lane: true };

/** 從第一章依序試玩到這一章之前，回傳結束時的狀態 */
function playBefore(book: Book, story: Story, random: () => number, loose: number, deck?: object): State | undefined {
  const before = chapterBefore(book, story.chapter);
  if (!before) return undefined;
  const carry = playBefore(book, before, random, loose, deck);
  let step = start(book, before.chapter.id, { random: ['clerk', 'defendant'].includes(before.chapter.line ?? '') ? random : () => 0, // 書記官線的判決看這一章的亂數（P14c）；被告線有些格要特定的真相才會出現（P16e）
    ...(carry && { carry }), ...(deck && { deck }) });
  for (let k = 0; k < LIMIT && step.node; k++) {
    const pick = wander(step, random, loose);
    step = pick === null ? next(book, step.game) : choose(book, step.game, pick);
  }
  return step.node ? undefined : step.game.state;
}

/** 前面幾章的結果，同一章只玩一次，之後的格沿用（P16c）。第 n 份的亂數固定，結果和找哪一格無關 */
const befores = new WeakMap<Book, Map<string, (State | undefined)[]>>();
function before(book: Book, story: Story, n: number): State | undefined {
  const all = befores.get(book) ?? new Map<string, (State | undefined)[]>(); befores.set(book, all);
  const list = all.get(story.chapter.id) ?? []; all.set(story.chapter.id, list);
  if (!(n in list)) list[n] = playBefore(book, story, seeded(1000 + n), LOOSE[(n >> 1) % LOOSE.length]!, n & 1 ? EVERY : undefined);
  return list[n];
}

/** 走到某一格，開發頁用：先每一格都選第一個選項，走不到再試玩。走不到就回傳 undefined */
export function walkTo(book: Book, target: string, plays = 20000): Step | undefined {
  const story = book.storyOf(target);
  if (!story) return undefined;
  const random = seeded(4);
  const pool: State[] = []; // 前面幾章的結果。有些格要看它才會出現；從頭玩很慢，每一份多用幾次
  for (let i = 0; i < plays; i++) {
    const loose = LOOSE[(i >> 1) % LOOSE.length]!;
    if (i % 8 === 1) { const s = before(book, story, i >> 3); if (s) pool.push(s); }
    const carry = i % 2 ? pool[Math.floor(random() * pool.length)] : undefined;
    let step = start(book, story.chapter.id, { random: (story.chapter.line === 'defendant' || story.chapter.case) && i > 8 ? random : () => 0, ...(carry && { carry }), ...(!carry && i & 4 && { deck: EVERY }) });
    for (let k = 0; k < LIMIT; k++) {
      if (step.entered.includes(target)) return step;
      if (!step.node) break;
      const pick = i ? wander(step, random, loose) : moves(step.node, step.game.state)[0]!;
      step = pick === null ? next(book, step.game) : choose(book, step.game, pick);
    }
  }
  return undefined;
}

/** 這一格能做的事：選項代號（含逾時），null 是「繼續」 */
export function moves(node: Node, state: State): (string | null)[] {
  if (!node.choices) return [null];
  const w = node.widget;
  const open = visibleChoices(node, state).map((c) => c.id);
  // 勾選的結果由規則決定，條件不成立的規則選不到
  if (w?.kind === 'cards') {
    const can = new Set(w.rules.filter((r) => !r.if || test(r.if, state)).map((r) => r.to));
    return open.filter((id) => can.has(id));
  }
  return w?.kind === 'objection' ? [...open, w.late] : open;
}
