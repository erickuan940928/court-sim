// 異議處分的倒數。只回傳選了哪個選項，記帳與跳格由引擎做。
import { person } from '../content/people.ts';
import type { Chapter, Widget } from '../engine/types.ts';
import { h } from './dom.ts';

type Objection = Extract<Widget, { kind: 'objection' }>;

export function objectionText(w: Objection, titles?: Chapter['titles']): { nodes: Node[]; left: HTMLElement } {
  // 每秒會變的數字不給螢幕閱讀器念，不然會一直打斷
  const left = h('span', { 'aria-hidden': 'true' });
  const name = (id: Objection['by']) => person(id, false, titles).record;
  return {
    left,
    nodes: [
      h('h2', {}, '異議', left),
      h('blockquote', {}, `${name(w.ask.who)}：${w.ask.text}`),
      h('dl', {}, h('dt', {}, name(w.by)), h('dd', {}, w.ground), ...(w.reply ? [h('dt', {}, name(w.ask.who)), h('dd', {}, w.reply)] : [])),
    ],
  };
}

/** paused 為真時停住，enabled 為假時不倒數。回傳停止函式 */
export function countdown(seconds: number, edge: HTMLElement, label: HTMLElement, o: { paused: () => boolean; enabled: () => boolean; onLate: () => void }): () => void {
  let left = seconds;
  let last = performance.now();
  const tick = () => {
    const now = performance.now();
    if (o.enabled() && !o.paused()) left -= Math.min(now - last, 500) / 1000;
    last = now;
    edge.hidden = !o.enabled();
    edge.style.setProperty('--left', String(Math.max(0, left / seconds)));
    edge.classList.toggle('last', left <= 3);
    label.textContent = o.enabled() ? `剩 ${Math.max(0, Math.ceil(left))} 秒` : '不限時';
    if (left > 0) return;
    stop();
    o.onLate();
  };
  const timer = setInterval(tick, 100);
  const stop = () => { clearInterval(timer); edge.hidden = true; };
  tick();
  return stop;
}
