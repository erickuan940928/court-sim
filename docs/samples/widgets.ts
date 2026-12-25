// 特殊互動的畫面和判定。P5 以前的已經做進遊戲；標「P7」的是第五章新增的部分（表決板、結局頁），已放進 P6 成品，在 360×640、640×360、1280×720 和三種文字大小從頭玩過。
// 只負責顯示和回報結果；記帳、存檔、跳到哪一格照舊由引擎做。可以拆成幾個檔，el 換成專案裡現有的函式。樣式在 ui.html 最後一段。
// 呼叫的人要擋掉剛出現的 0.4 秒（ENGINE G8 第 8 點）；log 用 Effect 寫進紀錄；問題那一句要放進螢幕閱讀器的朗讀區。
import type { CardRule, Choice, ClockRow, Cond, Ending, Widget, WarrantForm } from '../../src/engine/types';
import { epilogue, live, type Board, type Facts } from '../../src/rules/verdict';

// ── 純函式：放 src/rules/，要寫測試 ──
const at = (t: string) => Date.parse(t.replace(' ', 'T') + ':00+08:00') / 60000;
export const minutes = (r: ClockRow) => at(r.to) - at(r.from);
export const hm = (m: number) => `${Math.floor(m / 60)} 小時 ${m % 60} 分`;
/** off＝玩家認為不計入的是第幾列；limit＝時限（小時，取自 law-constants） */
export function countClock(rows: ClockRow[], off: ReadonlySet<number>, limit: number) {
  const sum = (pick: (i: number) => boolean) => rows.reduce((a, r, i) => a + (pick(i) ? minutes(r) : 0), 0);
  const total = sum(() => true), cut = sum(i => off.has(i)), counted = total - cut, late = counted > limit * 60;
  const extra = rows.some((r, i) => off.has(i) && !r.off), missed = rows.some((r, i) => !off.has(i) && r.off);
  const result: 'right' | 'late' | 'over' | 'under' = !extra && !missed ? 'right' : late ? 'late' : extra ? 'over' : 'under';
  return { total, cut, counted, late, result };
}
export const pickCards = (rules: CardRule[], on: ReadonlySet<string>, test: (c: Cond) => boolean) =>
  rules.find(r => (!r.if || test(r.if)) && (!r.has || r.has.some(id => on.has(id))) && (!r.lacks || r.lacks.some(id => !on.has(id)))
    && (!r.fewer || r.fewer[1].filter(id => on.has(id)).length < r.fewer[0]))!.to;   // P5：fewer＝這幾張裡勾到的不到幾張
/** P5：選項的順序。seed 每次開始一章時重抽，存在 state.seed；0＝照劇本寫的順序。異議面板不打亂 */
export function mix<T extends { id: string }>(list: T[], seed: number, node: string): T[] {
  if (!seed) return list;
  const rank = (id: string) => { let x = seed >>> 0; for (const c of node + id) x = Math.imul(x ^ c.codePointAt(0)!, 16777619) >>> 0; x = Math.imul(x ^ x >>> 15, 2246822519) >>> 0; return (x ^ x >>> 13) >>> 0; };
  return [...list].sort((a, b) => rank(a.id) - rank(b.id));
}

// ── 畫面 ──
type Child = HTMLElement | string | false | undefined;
function el(tag: string, attrs: Record<string, unknown> = {}, ...kids: Child[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener); else if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : String(v));
  e.append(...kids.filter(k => k !== undefined && k !== false)); return e;
}
const pressed = (b: HTMLElement, on: boolean) => b.setAttribute('aria-pressed', String(on));
/** 還沒捲到底就顯示「往下還有」。畫面換掉時不必另外清除 */
const more = (list: HTMLElement) => { const f = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 12); list.addEventListener('scroll', f); new ResizeObserver(f).observe(list); return list; };

/** 逐項審的表。放在 .bottom.pick.form 的 .say 裡，下面照舊接 .choices。decided＝那一格最近一次選了哪個 choice；test（P5）＝判斷這一列要不要列出來；fill（P7）＝把抬頭欄的 {路徑} 換成狀態裡的值 */
export function warrantPaper(form: WarrantForm, current: string, decided: (node: string) => string | undefined, test: (c: Cond) => boolean, fill: (text: string) => string) {
  const list = form.rows.filter(r => !r.if || test(r.if)).map(r => {
    const done = r.node === current ? undefined : decided(r.node);
    return el('li', { 'aria-current': r.node === current && 'step' }, el('b', {}, r.label), el('span', {}, r.ask), done && el('em', {}, r.mark[done]));
  });
  requestAnimationFrame(() => list.find(li => li.hasAttribute('aria-current'))?.scrollIntoView({ block: 'nearest' }));
  return el('article', { class: 'paper slip' }, el('h3', {}, form.title), el('dl', {}, ...form.head.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, fill(v))])), el('ol', {}, ...list));
}

/** 二十四小時時間表。law＝「法條」按鈕；done 收到結果和要寫進紀錄的一行 */
export function clockPanel(ask: string, w: Extract<Widget, { kind: 'clock' }>, limit: number, law: HTMLElement | undefined, done: (choice: string, log: string) => void) {
  const off = new Set<number>(), all = countClock(w.rows, off, limit).total;
  const bar = el('i'), meter = el('div', { class: 'meter', 'aria-hidden': 'true' }, bar, el('b', { style: `left:${limit * 6000 / all}%` })), big = el('strong'), small = el('small'), go = el('button', { type: 'button', class: 'go', onclick: () => { const c = countClock(w.rows, off, limit); done(w.to[c.result], `你認為不計入的時段共 ${c.cut} 分鐘，計入 ${hm(c.counted)}。`); } });
  let day = '';
  const rows = w.rows.map((r, i) => {
    const [d, from] = r.from.split(' '), md = d.slice(5).replace('-', '/'), tag = el('em'), head = md === day ? '' : `${md}　`; day = md;
    const b = el('button', { type: 'button', onclick: () => { off.has(i) ? off.delete(i) : off.add(i); draw(); } }, el('time', {}, `${head}${from}～${r.to.split(' ')[1]}`), el('span', {}, r.text), tag);
    return { b, draw: () => { pressed(b, off.has(i)); tag.textContent = off.has(i) ? '不計入' : `${minutes(r)} 分`; } };
  });
  const draw = () => {
    const c = countClock(w.rows, off, limit); rows.forEach(r => r.draw());
    bar.style.width = `${c.counted * 100 / all}%`; meter.classList.toggle('late', c.late); big.textContent = hm(c.counted); small.textContent = `全程 ${hm(c.total)}，扣除 ${c.cut} 分`; go.textContent = c.late ? w.done.late : w.done.ok;
  };
  draw();
  return el('section', { class: 'bottom clock' }, el('div', { class: 'sum' }, el('p', { class: 'ask' }, ask), meter, el('p', { class: 'calc', 'aria-live': 'polite' }, el('span', {}, '計入 ', big), small)),
    more(el('ol', { class: 'rows', 'aria-label': '點一下，標成不計入' }, ...rows.map(r => el('li', {}, r.b)))), el('div', { class: 'foot' }, law, go));
}

/** 勾選卡片。數字鍵可以勾選（toggle），Enter 送出。P5：有 tags 時不畫勾選框，右邊顯示兩種標記，點一下換另一種 */
export function cardsPanel(ask: string, w: Extract<Widget, { kind: 'cards' }>, test: (c: Cond) => boolean, law: HTMLElement | undefined, done: (choice: string, log: string) => void) {
  const on = new Set<string>(), tags = w.tags;
  const items = w.cards.map(c => {
    const tag = tags && el('em', {}, tags[0]);
    const b = el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { on.has(c.id) ? on.delete(c.id) : on.add(c.id); pressed(b, on.has(c.id)); if (tag) tag.textContent = tags[on.has(c.id) ? 1 : 0]; } }, !tags && el('i', { 'aria-hidden': 'true' }), el('span', {}, c.text), tag);
    return b;
  });
  const said = (list: string) => tags ? `你列為「${tags[1]}」的：${list || '沒有'}。` : list ? `你勾選了：${list}。` : '你什麼都沒有勾選。';
  const go = el('button', { type: 'button', class: 'go', onclick: () => done(pickCards(w.rules, on, test), said(w.cards.filter(c => on.has(c.id)).map(c => c.text.replace(/。$/, '')).join('；'))) }, w.done);
  return { panel: el('section', { class: 'bottom cards' }, el('div', { class: 'say' }, el('p', { class: 'narrate' }, ask)), more(el('ol', { class: tags ? 'picks tags' : 'picks', 'aria-label': tags ? `點一下，在「${tags[0]}」和「${tags[1]}」之間切換` : '可以選好幾個' }, ...items.map(b => el('li', {}, b)))), el('div', { class: 'foot' }, law, go)), toggle: (i: number) => items[i]?.click() };
}

/** P5：案卷的文件清單。收成一行，點開才列出全部；選了一份就收起來，文件馬上看得到。current＝正在看的那一份；fresh＝還沒看過的 */
export function fileList<T extends { title: string }>(docs: T[], current: T, fresh: T[], open: (d: T) => void) {
  const box = el('details', { class: 'files' },
    el('summary', { class: fresh.length ? 'new' : undefined }, `全部 ${docs.length} 份文件`),
    el('ol', {}, ...docs.map(d => el('li', {}, el('button', { type: 'button', class: fresh.includes(d) ? 'new' : undefined, 'aria-current': String(d === current), onclick: () => { box.open = false; open(d); } }, d.title))))) as HTMLDetailsElement;
  return box;
}

// ── P7：表決板。資料用 verdict.ts 的 board(state, id) ──
/** 放在 .say 裡、文字的上面。widget 是 vote 的格（section 加上 vote）和有 board 的格（section 加上 tally）都用它 */
export const ballot = (b: Board) => el('ol', { class: b.rows.some(r => r.sum) ? 'ballot counted' : 'ballot', 'aria-label': b.title },
  ...b.rows.map(r => el('li', { class: r.hit ? 'hit' : r.also && 'also' }, el('b', { class: 'plate judge' }, r.name), el('span', {}, r.text), r.sum && el('em', {}, r.sum))));

// ── P7：結局頁（ENGINE G6）。放在整頁的 <main class="page ending"> 裡 ──
export interface EndingInput {
  state: Omit<Facts, 'choices'> & { choices: { node: string; choice: string; verdict: string; step: string; date: string; note?: string }[] };
  ending: Ending; test: (c: Cond) => boolean;
  chapters: { id: string; title: string }[];                       // 正式章節，照順序
  choiceOf: (node: string, choice: string) => Choice | undefined;   // 從所有章節裡找那個選項
  cite: (law: string) => string;                                    // 條號換成全名，和檢討頁用同一個函式
  day: (date: string) => string;                                    // 日期的寫法，和檢討頁用同一個函式
  verdictName: Record<string, string>;                              // ok 妥適、flaw 有瑕疵、illegal 違法、discretion 裁量
  menu: HTMLElement;                                                // 「再玩一次」的按鈕，由頁面提供
}
export function endingPage({ state, ending, test, chapters, choiceOf, cite, day, verdictName, menu }: EndingInput): HTMLElement[] {
  const story = epilogue(state), alive = new Set(live(state)), tag = (laws: string[]) => laws.length > 0 && el('small', {}, laws.map(cite).join('、'));
  const courts = el('ol', { class: 'courts' }, ...story.courts.map(c => el('li', {}, el('h3', {}, c.court, el('time', { datetime: c.date }, day(c.date))), el('p', {}, c.result), c.why && el('p', { class: 'why' }, c.why), tag(c.law))));
  const truth = ending.truth[state.truth as 'A'], hidden = el('div', { class: 'night', tabindex: '-1', hidden: true }, el('h3', {}, truth.title), ...truth.body.map(t => el('p', {}, t)), el('p', { class: 'match' }, ending.match.find(m => test(m.if))!.text), el('p', { class: 'close' }, ending.close));
  const show = el('button', { type: 'button', class: 'go', 'aria-expanded': 'false', onclick: () => { hidden.hidden = false; show.remove(); hidden.focus({ preventScroll: true }); } }, '看那天晚上發生了什麼事');
  const review = chapters.map(({ id, title }) => {
    const mine = state.choices.filter(c => c.node.startsWith(id + '.')), of = (v: string) => mine.filter(c => c.verdict === v), wrong = mine.filter(c => c.verdict === 'illegal' || c.verdict === 'flaw');
    if (!mine.length) return el('p', { class: 'note' }, `${title}：這次沒有玩，用的是預設狀態。`);
    const row = (c: (typeof mine)[number]) => { const x = choiceOf(c.node, c.choice); return x && el('li', {}, el('p', { class: 'where' }, `${c.step}　${day(c.date)}`), el('p', {}, x.text), c.note && el('p', { class: 'picked' }, c.note),
      el('span', { class: `v ${c.verdict}` }, verdictName[c.verdict]), el('p', {}, x.why), x.err && ![...alive].some(e => e.node === c.node && e.code === x.err) && el('p', { class: 'fixed' }, '後來再開辯論，已經補正。'), tag(x.law)); };
    const count = [of('illegal').length && `違法 ${of('illegal').length}`, of('flaw').length && `有瑕疵 ${of('flaw').length}`].filter(Boolean).join('、') || '沒有問題';
    return el('details', { class: 'review' }, el('summary', {}, el('b', {}, title), el('span', {}, count)), ...(wrong.length ? [el('ol', {}, ...wrong.map(row))] : []),
      el('p', { class: 'note' }, `妥適 ${of('ok').length} 件。${of('discretion').length ? `留給你裁量的 ${of('discretion').length} 件，沒有標準答案：` : ''}`), ...(of('discretion').length ? [el('ul', { class: 'own' }, ...of('discretion').map(c => el('li', {}, `${c.step}：${choiceOf(c.node, c.choice)?.text ?? ''}`)))] : []));
  });
  return [el('h1', {}, '判決之後'), el('section', { 'aria-label': '判決與上級審' }, courts, ...story.notes.map(n => el('p', { class: 'note' }, n)), story.law.length > 0 && el('p', { class: 'note' }, story.law.map(cite).join('、'))),
    el('section', { class: 'truth' }, el('h2', {}, '真相'), show, hidden), el('section', {}, el('h2', {}, '程序檢討'), ...review), el('section', {}, el('h2', {}, '再玩一次'), menu)];
}
