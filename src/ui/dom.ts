type Child = Node | string | false | null | undefined;
/** 建立元素。on 開頭的是事件，其他是屬性；文字一律當純文字 */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  e.append(...children.filter((c): c is Node | string => c !== null && c !== undefined && c !== false));
  return e;
}
/** 日期，有時刻就一起顯示：2026-10-17 16:30 → 2026 年 10 月 17 日　16:30 */
export function dateText(date: string): string {
  const [day, time] = date.split(' ');
  const [y, m, d] = day!.split('-').map(Number);
  return `${y} 年 ${m} 月 ${d} 日${time ? `　${time}` : ''}`;
}
export const button = (text: string, onclick: () => void, cls?: string) => h('button', { type: 'button', class: cls, onclick }, text);
