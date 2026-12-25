// 右側面板：案卷、紀錄、法條、設定
import { person } from '../content/names.ts';
import { docBody, docMark, markSeen, newestDoc, unread, visibleDocs, type Game, type Line, type Story } from '../engine/engine.ts';
import { articleName, loadLawText, parseLaw, type Citation, type LawText } from '../rules/law.ts';
import { isMobile, LEVEL_NAME, levelsFor } from '../scene/quality.ts';
import type { Chapter, Doc, RoleId } from '../engine/types.ts';
import { button, h } from './dom.ts';
import type { Options, Settings } from './options.ts';
import { fileList } from './widgets.ts';

export interface Sheet { close: () => void }

/** 打開面板：焦點留在裡面，關閉後回到原來的按鈕 */
export function openSheet(host: HTMLElement, title: string, body: Node[], onclose: () => void = () => {}): Sheet {
  const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const close = () => {
    if (!sheet.isConnected) return;
    sheet.remove();
    for (const e of others) e.inert = false;
    removeEventListener('keydown', key, true);
    onclose();
    if (back?.isConnected) back.focus();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const all = [...sheet.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],summary,[tabindex="0"]')]
      .filter((x) => x.tagName === 'SUMMARY' || !x.closest('details:not([open])')); // 收起來的清單不能停
    const edge = e.shiftKey ? all[0] : all.at(-1);
    if (document.activeElement !== edge && sheet.contains(document.activeElement)) return;
    e.preventDefault();
    (e.shiftKey ? all.at(-1) : all[0])?.focus();
  };
  const shut = button('關閉', close);
  const sheet = h('aside', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('header', {}, h('h2', {}, title), shut), h('div', { class: 'body', tabindex: '0' }, ...body));
  const others = [...host.children].filter((e): e is HTMLElement => e instanceof HTMLElement && !e.inert);
  for (const e of others) e.inert = true;
  host.append(sheet);
  addEventListener('keydown', key, true);
  shut.focus();
  return { close };
}

/** 先顯示最新的那一份；看過的記在 game 裡，onSeen 負責存檔 */
export function docsBody(story: Story, game: Game, onSeen: () => void): Node[] {
  const docs = visibleDocs(story, game.state);
  const newest = newestDoc(story, game);
  if (!newest) return [h('p', { class: 'note' }, '目前沒有文件。')];
  const box = h('div', { class: 'docs' });
  const show = (d: Doc) => {
    markSeen(game, d);
    onSeen();
    const mark = docMark(d, game.state);
    box.replaceChildren(fileList(docs, d, unread(story, game), (x) => { show(x); box.querySelector('summary')?.focus(); }),
      h('article', { class: 'paper' }, h('h3', {}, d.title), mark && h('p', { class: 'stamp' }, mark), ...docBody(d, game.state).map((t) => h('p', {}, t))));
  };
  show(newest);
  return [box];
}

export function logBody(game: Game, { me, titles, title }: Chapter): Node[] {
  const record = (id: RoleId) => person(id, id === me, titles).record;
  const row = (l: Line) => {
    if (l.kind === 'say') return h('p', {}, `${record(l.who!)}：${l.text}`);
    if (l.kind === 'act') return h('p', {}, h('b', {}, `${record(me)}決定：${l.text}`));
    if (l.kind === 'ruling') return h('p', {}, h('b', {}, `${record(me)}處分：${l.text}`));
    return h('p', {}, `（${l.text}）`);
  };
  return [h('article', { class: 'paper' }, h('h3', {}, title), ...game.log.map(row))];
}

export function lawBody(refs: string[]): Node[] {
  const box = h('div', { class: 'body', style: 'padding:0;overflow:visible' });
  const load = () => {
    box.replaceChildren(h('p', { class: 'note', role: 'status' }, '法條載入中…'));
    loadLawText().then((t) => box.replaceChildren(...lawPapers(refs, t)), () => {
      box.replaceChildren(h('p', { class: 'note', role: 'alert' }, '法條沒有載入成功。'), button('再試一次', load, 'ghost'));
    });
  };
  load();
  return [box];
}
/** 同一條只列一次，標出引用的那一項或那一款 */
function lawPapers(refs: string[], text: LawText): Node[] {
  const out: Node[] = [];
  const groups = new Map<string, Citation[]>();
  for (const r of refs) {
    const c = parseLaw(r);
    if (c) groups.set(`${c.law}§${c.art}`, [...(groups.get(`${c.law}§${c.art}`) ?? []), c]);
    else if (text.notes[r]) out.push(h('article', { class: 'paper' }, h('h3', {}, text.notes[r].name), h('p', {}, text.notes[r].text)));
  }
  for (const cites of groups.values()) {
    const { law, art } = cites[0]!;
    const source = text.laws[law]!;
    const paras = source.art[art]!;
    const cited = (p: number, item?: number) => cites.some((c) => (c.para ?? (c.item ? 1 : undefined)) === p && c.item === item);
    const body: Node[] = [];
    paras.forEach((lines, i) => {
      const number = paras.length > 1 ? `${i + 1}　` : '';
      body.push(h('p', { class: cited(i + 1) && 'cite' }, `${number}${lines[0]}`));
      if (lines.length > 1) body.push(h('ol', {}, ...lines.slice(1).map((t, k) => h('li', { class: cited(i + 1, k + 1) && 'cite' }, `${NUMERALS[k] ?? k + 1}、${t}`))));
    });
    out.push(h('article', { class: 'paper' }, h('h3', {}, articleName(law, art)), ...body), h('p', { class: 'note' }, `${source.date} 公布版本。資料來源：全國法規資料庫。`));
  }
  return out;
}
const NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', ...['一', '二', '三', '四', '五', '六', '七', '八', '九'].map((n) => `十${n}`), '二十'];

export function settingsBody(settings: Settings, extra: Node[] = []): Node[] {
  function group<K extends keyof Options>(legend: string, key: K, choices: [Options[K], string][]) {
    const buttons = choices.map(([v, name]) => button(name, () => { settings.set(key, v); mark(); }));
    const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(settings.value[key] === choices[i]![0])));
    mark();
    return h('fieldset', { class: 'set' }, h('legend', {}, legend), h('div', { class: 'seg' }, ...buttons));
  }
  return [
    group('文字大小', 'size', [['m', '標準'], ['l', '大'], ['xl', '特大']]),
    group('聲音', 'sound', [['on', '正常'], ['low', '小聲'], ['off', '關']]),
    group('提示模式：選項旁顯示相關條號', 'hints', [[true, '開'], [false, '關']]),
    group('異議倒數', 'timer', [[true, '開'], [false, '關']]),
    group('減少動態', 'motion', [['auto', '跟隨系統'], ['on', '開'], ['off', '關']]),
    group('畫質', 'quality', [['auto', '自動'], ...levelsFor(isMobile()).map((l): [Options['quality'], string] => [l, LEVEL_NAME[l]])]),
    ...extra,
  ];
}
