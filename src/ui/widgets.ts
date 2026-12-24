// 第一章三種特殊互動的畫面（來自 docs/samples/widgets.ts）。只負責顯示和回報結果，記帳、存檔、跳到哪一格由引擎做。
import type { Cond, WarrantForm, Widget } from '../engine/types.ts';
import { pickCards } from '../rules/cards.ts';
import { countClock, hm, minutes } from '../rules/clock.ts';
import { button, h } from './dom.ts';

type Done = (choice: string, log: string) => void;
const pressed = (b: HTMLElement, on: boolean) => b.setAttribute('aria-pressed', String(on));
/** 還沒捲到底就顯示「往下還有」。畫面換掉時不必另外清除 */
const more = (list: HTMLElement) => {
  const f = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 12);
  list.addEventListener('scroll', f);
  new ResizeObserver(f).observe(list);
  return list;
};

/** 聲請書。decided＝那一格最近一次選了哪個 choice */
export function warrantPaper(form: WarrantForm, current: string, decided: (node: string) => string | undefined) {
  const list = form.rows.map((r) => {
    const done = r.node === current ? undefined : decided(r.node);
    return h('li', { 'aria-current': r.node === current && 'step' }, h('b', {}, r.label), h('span', {}, r.ask), done !== undefined && h('em', {}, r.mark[done]));
  });
  requestAnimationFrame(() => list.find((li) => li.hasAttribute('aria-current'))?.scrollIntoView({ block: 'nearest' }));
  return h('article', { class: 'paper slip' }, h('h3', {}, form.title),
    h('dl', {}, ...form.head.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])), h('ol', {}, ...list));
}

/** 二十四小時時間表。law＝「法條」按鈕；done 收到結果和要寫進紀錄的一行 */
export function clockPanel(ask: string, w: Extract<Widget, { kind: 'clock' }>, limit: number, law: HTMLElement | undefined, done: Done) {
  const off = new Set<number>();
  const all = countClock(w.rows, off, limit).total;
  const bar = h('i');
  const meter = h('div', { class: 'meter', 'aria-hidden': 'true' }, bar, h('b', { style: `left:${(limit * 6000) / all}%` }));
  const big = h('strong');
  const small = h('small');
  const go = button('', () => {
    const c = countClock(w.rows, off, limit);
    done(w.to[c.result], `你認為不計入的時段共 ${c.cut} 分鐘，計入 ${hm(c.counted)}。`);
  }, 'go');
  let day = '';
  const rows = w.rows.map((r, i) => {
    const [d, from] = r.from.split(' ') as [string, string];
    const md = d.slice(5).replace('-', '/');
    const tag = h('em');
    const head = md === day ? '' : `${md}　`;
    day = md;
    const b = h('button', { type: 'button', onclick: () => { if (!off.delete(i)) off.add(i); draw(); } },
      h('time', {}, `${head}${from}～${r.to.split(' ')[1]}`), h('span', {}, r.text), tag);
    return { b, draw: () => { pressed(b, off.has(i)); tag.textContent = off.has(i) ? '不計入' : `${minutes(r)} 分`; } };
  });
  const draw = () => {
    const c = countClock(w.rows, off, limit);
    for (const r of rows) r.draw();
    bar.style.width = `${(c.counted * 100) / all}%`;
    meter.classList.toggle('late', c.late);
    big.textContent = hm(c.counted);
    small.textContent = `全程 ${hm(c.total)}，扣除 ${c.cut} 分`;
    go.textContent = c.late ? w.done.late : w.done.ok;
  };
  draw();
  const list = more(h('ol', { class: 'rows', tabindex: '-1', 'aria-label': '點一下，標成不計入' }, ...rows.map((r) => h('li', {}, r.b))));
  return {
    list,
    panel: h('section', { class: 'bottom clock' },
      h('div', { class: 'sum' }, h('p', { class: 'ask' }, ask), meter, h('p', { class: 'calc', 'aria-live': 'polite' }, h('span', {}, '計入 ', big), small)),
      list, h('div', { class: 'foot' }, law, go)),
  };
}

/** 勾選卡片。數字鍵可以勾選（toggle），Enter 送出（submit） */
export function cardsPanel(ask: string, w: Extract<Widget, { kind: 'cards' }>, test: (c: Cond) => boolean, law: HTMLElement | undefined, done: Done) {
  const on = new Set<string>();
  const items = w.cards.map((c) => {
    const b = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (!on.delete(c.id)) on.add(c.id); pressed(b, on.has(c.id)); } },
      h('i', { 'aria-hidden': 'true' }), h('span', {}, c.text));
    return b;
  });
  const go = button(w.done, () => done(pickCards(w.rules, on, test),
    on.size ? `你勾選了：${w.cards.filter((c) => on.has(c.id)).map((c) => c.text.replace(/。$/, '')).join('；')}。` : '你什麼都沒有勾選。'), 'go');
  const list = more(h('ol', { class: 'picks', tabindex: '-1', 'aria-label': '可以選好幾個' }, ...items.map((b) => h('li', {}, b))));
  return {
    list, toggle: (i: number) => items[i]?.click(), submit: () => go.click(),
    panel: h('section', { class: 'bottom cards' }, h('div', { class: 'say' }, h('p', { class: 'narrate' }, ask)), list, h('div', { class: 'foot' }, law, go)),
  };
}
