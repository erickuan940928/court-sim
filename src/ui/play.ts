// 遊戲畫面：把引擎的輸出變成文字、選項與面板，並通知 3D。沒有 3D 也能玩完。
import { person } from '../content/people.ts';
import { BOOK } from '../content/story.ts';
import { choose, next, visibleChoices, type Game, type Step } from '../engine/engine.ts';
import type { Node as StoryNode } from '../engine/types.ts';
import { button, h } from './dom.ts';
import { countdown, objectionText } from './objection.ts';
import type { Settings } from './options.ts';
import { docsBody, lawBody, logBody, openSheet, settingsBody, type Sheet } from './sheets.ts';

/** 3D 這一邊要做的事。做不到時就只剩文字 */
export interface Show {
  /** 載完才算準備好 */
  ready: Promise<void>;
  /** 直接擺成目前的樣子，不演過場 */
  restore(step: Step): void;
  /** 演這一步 */
  perform(step: Step): void;
  dispose(): void;
}
export type ShowMaker = (view: HTMLElement, settings: Settings, game: Game, progress: (text: string) => void) => Promise<Show>;

const CHARS_PER_SECOND = 25;
/** 選項剛出現時不接受點擊，避免連點時誤選 */
const GUARD_MS = 400;

export interface PlayOptions {
  first: Step;
  settings: Settings;
  makeShow?: ShowMaker | undefined;
  /** 每進一格呼叫，回傳有沒有存成功 */
  onStep: (game: Game) => boolean;
  onEnd: (game: Game) => void;
  onHome: () => void;
}

export function play(root: HTMLElement, o: PlayOptions): () => void {
  const { settings } = o;
  let step = o.first;
  const story = BOOK.story(step.game.chapter);
  const { me } = story.chapter;

  const veil = h('div', { class: 'veil' });
  const view = h('div', { class: 'view', 'aria-hidden': 'true' }, veil);
  const title = h('strong');
  const date = h('time');
  const top = h('header', { class: 'top' }, h('div', {}, title, date),
    button('案卷', () => open('案卷', docsBody(story, step.game))),
    button('紀錄', () => { open('紀錄', logBody(step.game, me)); const b = root.querySelector('.sheet .body'); if (b) b.scrollTop = b.scrollHeight; }),
    button('設定', () => open('設定', settingsBody(settings, [button('回首頁', o.onHome, 'ghost')]))));
  const edge = h('div', { class: 'edge', hidden: true });
  const live = h('p', { class: 'sr', 'aria-live': 'polite' });
  let bottom = h('section', { class: 'bottom' });
  const game = h('div', { class: 'game play' }, view, top, edge, live, bottom);
  root.replaceChildren(game);

  let show: Show | undefined;
  let sheet: Sheet | undefined;
  let closed = false;
  let begun = false;
  let warned = false;
  /** 清掉這一格的計時器 */
  let stop: () => void = () => {};
  /** 按「繼續」時要做的事；有選項時是 undefined */
  let advance: (() => void) | undefined;
  let pick: (index: number) => void = () => {};

  function open(name: string, body: Node[]) {
    sheet?.close();
    sheet = openSheet(game, name, body, () => { sheet = undefined; });
  }
  function toast(text: string) {
    const t = h('p', { class: 'toast', role: 'status' }, text);
    game.append(t);
    setTimeout(() => t.remove(), 6000);
  }

  function go(to: Step) {
    stop();
    step = to;
    if (!o.onStep(step.game) && !warned) {
      warned = true;
      toast('這個瀏覽器不能存檔，關掉後進度會消失。');
    }
    if (!step.node) { o.onEnd(step.game); return; }
    try {
      show?.perform(step);
    } catch (e) {
      console.error(e);
    }
    render(step.node);
  }

  function render(node: StoryNode) {
    const { state } = step.game;
    title.textContent = state.view.step;
    date.dateTime = state.view.date;
    const [y, m, d] = state.view.date.split('-').map(Number);
    date.textContent = `${y} 年 ${m} 月 ${d} 日`;

    const held = document.activeElement === document.body || bottom.contains(document.activeElement);
    const choices = visibleChoices(node, state);
    const stops: (() => void)[] = [];
    stop = () => { for (const s of stops.splice(0)) s(); };
    advance = undefined;
    pick = () => {};

    const law = node.law?.length ? button('法條', () => open('法條', lawBody(node.law!)), 'ghost') : undefined;
    const list = h('ol', { class: 'choices', tabindex: '-1', 'aria-label': '選項' }, ...choices.map((c, i) => h('li', {},
      h('button', { type: 'button', onclick: () => pick(i) }, h('b', {}, String(i + 1)), h('span', {}, c.text), settings.value.hints && h('small', {}, c.law.join('、'))))));
    const showChoices = () => {
      const since = performance.now();
      list.hidden = false;
      pick = (i) => {
        const c = choices[i];
        if (c && performance.now() - since >= GUARD_MS) go(choose(BOOK, step.game, c.id));
      };
      const more = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 12);
      const watch = new ResizeObserver(more);
      watch.observe(list);
      list.addEventListener('scroll', more);
      stops.push(() => watch.disconnect());
      if (list.contains(document.activeElement) || bottom.contains(document.activeElement) || document.activeElement === document.body) list.focus({ preventScroll: true });
    };

    let fresh: HTMLElement;
    if (node.widget?.kind === 'objection') {
      const { late, seconds } = node.widget;
      const { nodes, left } = objectionText(node.widget);
      live.textContent = '';
      fresh = h('section', { class: 'bottom pick objection' }, h('div', { class: 'say', role: 'alert' }, ...nodes), list);
      bottom.replaceWith(fresh);
      bottom = fresh;
      showChoices();
      stops.push(countdown(seconds, edge, left, {
        paused: () => sheet !== undefined || document.hidden, enabled: () => settings.value.timer, onLate: () => go(choose(BOOK, step.game, late)),
      }));
    } else {
      const text = [...(node.text ?? '')];
      const shown = h('span');
      const rest = h('span', { class: 'rest' }, text.join(''));
      const who = node.who && person(node.who, node.who === me);
      const say = h('div', { class: 'say' },
        who && h('p', { class: 'name' }, h('b', { class: `plate${who.judge ? ' judge' : ''}` }, who.plate), who.title, node.voice && '（只聽得到聲音）'),
        h('p', { class: !who && 'narrate', 'aria-hidden': 'true' }, shown, rest));
      live.textContent = `${who ? `${who.plate}：` : ''}${node.text ?? ''}`;
      const forward = button('繼續', () => advance?.(), 'go');
      const foot = h('div', { class: 'foot' }, law, node.choices ? undefined : forward);
      list.hidden = true;
      fresh = h('section', { class: `bottom${node.choices ? ' pick' : ''}` }, say, node.choices ? list : foot);
      if (node.choices && law) say.append(h('p', { style: 'margin-top:6px' }, law));
      bottom.replaceWith(fresh);
      bottom = fresh;

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        shown.textContent = text.join('');
        rest.textContent = '';
        if (say.scrollHeight > say.clientHeight + 2) say.tabIndex = 0;
        if (node.choices) { advance = undefined; showChoices(); } else advance = () => go(next(BOOK, step.game));
      };
      advance = finish;
      if (settings.calm) finish();
      else {
        const began = performance.now();
        let count = 0;
        const timer = setInterval(() => {
          const n = Math.floor(((performance.now() - began) / 1000) * CHARS_PER_SECOND);
          if (n >= text.length) { clearInterval(timer); finish(); return; }
          if (n === count) return;
          count = n;
          shown.textContent = text.slice(0, n).join('');
          rest.textContent = text.slice(n).join('');
          if (say.scrollHeight > say.clientHeight + 2) say.scrollTop = shown.offsetTop + shown.offsetHeight - say.clientHeight;
        }, 40);
        stops.push(() => clearInterval(timer));
      }
      if (held && !node.choices) forward.focus({ preventScroll: true });
    }
  }

  // 點畫面任何地方都能繼續；按鈕有自己的動作
  game.addEventListener('click', (e) => {
    if (sheet || !begun || (e.target as Element).closest('button,a,.top,.sheet')) return;
    advance?.();
  });
  const key = (e: KeyboardEvent) => {
    if (sheet || !begun || e.ctrlKey || e.metaKey || e.altKey) return;
    const enter = e.key === 'Enter' || e.key === ' ';
    if (enter && e.repeat) { e.preventDefault(); return; } // 按住不放不會一直往下跳
    if (enter && !(e.target as Element).closest?.('button,a')) { e.preventDefault(); advance?.(); }
    if (/^[1-9]$/.test(e.key) && !e.repeat) pick(Number(e.key) - 1);
  };
  addEventListener('keydown', key);

  function begin() {
    if (begun || closed) return;
    begun = true;
    if (step.node) render(step.node);
  }
  async function prepare(make: ShowMaker) {
    const status = h('p', { role: 'status' }, '法庭準備中…');
    const skip = button('先看文字', begin, 'ghost');
    bottom.replaceChildren(h('div', { class: 'say' }, status), h('div', { class: 'foot' }, skip));
    skip.focus({ preventScroll: true });
    try {
      const s = await make(view, settings, step.game, (t) => { status.textContent = t; });
      if (closed) { s.dispose(); return; }
      await s.ready.catch((e: unknown) => { s.dispose(); throw e; });
      if (closed) { s.dispose(); return; }
      s.restore(step);
      show = s;
    } catch (e) {
      console.error(e);
      if (!closed) toast('3D 畫面沒有載入，改用文字進行。');
    }
    begin();
  }
  title.textContent = step.game.state.view.step;
  o.onStep(step.game);
  if (!step.node) o.onEnd(step.game);
  else if (o.makeShow) void prepare(o.makeShow);
  else begin();

  return () => {
    closed = true;
    stop();
    sheet?.close();
    removeEventListener('keydown', key);
    show?.dispose();
  };
}
