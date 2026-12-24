// 第一章三種特殊互動的畫面和判定。已放進 P3 成品，在 360×640、640×360、1280×720 和三種文字大小從頭玩過。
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
  rules.find(r => (!r.if || test(r.if)) && (!r.has || r.has.some(id => on.has(id))) && (!r.lacks || r.lacks.some(id => !on.has(id))))!.to;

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

/** 聲請書。放在 .bottom.pick.form 的 .say 裡，下面照舊接 .choices。decided＝那一格最近一次選了哪個 choice */
export function warrantPaper(form: WarrantForm, current: string, decided: (node: string) => string | undefined) {
  const list = form.rows.map(r => {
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

/** 勾選卡片。數字鍵可以勾選（toggle），Enter 送出 */
export function cardsPanel(ask: string, w: Extract<Widget, { kind: 'cards' }>, test: (c: Cond) => boolean, law: HTMLElement | undefined, done: (choice: string, log: string) => void) {
  const on = new Set<string>();
  const items = w.cards.map(c => { const b = el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { on.has(c.id) ? on.delete(c.id) : on.add(c.id); pressed(b, on.has(c.id)); } }, el('i', { 'aria-hidden': 'true' }), el('span', {}, c.text)); return b; });
  const go = el('button', { type: 'button', class: 'go', onclick: () => done(pickCards(w.rules, on, test), on.size ? `你勾選了：${w.cards.filter(c => on.has(c.id)).map(c => c.text.replace(/。$/, '')).join('；')}。` : '你什麼都沒有勾選。') }, w.done);
  return { panel: el('section', { class: 'bottom cards' }, el('div', { class: 'say' }, el('p', { class: 'narrate' }, ask)), more(el('ol', { class: 'picks', 'aria-label': '可以選好幾個' }, ...items.map(b => el('li', {}, b)))), el('div', { class: 'foot' }, law, go)), toggle: (i: number) => items[i]?.click() };
}
