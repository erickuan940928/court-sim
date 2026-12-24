// 特殊互動的畫面和判定。P4 已經做進遊戲；標「P5」的是第二章新增的部分，已放進 P4 成品，在 360×640、640×360、1280×720 和三種文字大小從頭玩過。
// 只負責顯示和回報結果；記帳、存檔、跳到哪一格照舊由引擎做。可以拆成幾個檔，el 換成專案裡現有的函式。樣式在 ui.html 最後一段。
// 呼叫的人要擋掉剛出現的 0.4 秒（ENGINE G8 第 8 點）；log 用 Effect 寫進紀錄；問題那一句要放進螢幕閱讀器的朗讀區。
import type { CardRule, ClockRow, Cond, Widget, WarrantForm } from '../../src/engine/types';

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

/** 逐項審的表。放在 .bottom.pick.form 的 .say 裡，下面照舊接 .choices。decided＝那一格最近一次選了哪個 choice；test（P5）＝判斷這一列要不要列出來 */
export function warrantPaper(form: WarrantForm, current: string, decided: (node: string) => string | undefined, test: (c: Cond) => boolean) {
  const list = form.rows.filter(r => !r.if || test(r.if)).map(r => {
    const done = r.node === current ? undefined : decided(r.node);
    return el('li', { 'aria-current': r.node === current && 'step' }, el('b', {}, r.label), el('span', {}, r.ask), done && el('em', {}, r.mark[done]));
  });
  requestAnimationFrame(() => list.find(li => li.hasAttribute('aria-current'))?.scrollIntoView({ block: 'nearest' }));
  return el('article', { class: 'paper slip' }, el('h3', {}, form.title), el('dl', {}, ...form.head.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])), el('ol', {}, ...list));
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
