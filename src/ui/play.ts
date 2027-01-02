// 遊戲畫面：把引擎的輸出變成文字、選項與面板，並通知 3D。沒有 3D 也能玩完。
import { person } from '../content/names.ts';
import { BOOK } from '../content/story.ts';
import { choose, next, unread, visibleChoices, type Game, type Step } from '../engine/engine.ts';
import { LOOKS } from '../engine/sight.ts';
import { fill, test } from '../engine/state.ts';
import type { Choice, Node as StoryNode } from '../engine/types.ts';
import { CUSTODY_HOURS } from '../rules/law-constants.ts';
import { mix } from '../rules/mix.ts';
import { board } from '../rules/verdict.ts';
import { button, dateText, h } from './dom.ts';
import { countdown, objectionText } from './objection.ts';
import type { Settings } from './options.ts';
import { docsBody, lawBody, logBody, openSheet, settingsBody, type Sheet } from './sheets.ts';
import { sound } from './sound.ts';
import { noises } from './sound-cues.ts';
import { ballot, cardsPanel, clockPanel, warrantPaper } from './widgets.ts';

/** 3D 這一邊要做的事。做不到時就只剩文字 */
export interface Show {
  /** 直接擺成目前的樣子，不演過場 */
  restore(step: Step): void;
  /** 有東西沒載到時的說明 */
  warning?: string | undefined;
  /** 演這一步 */
  perform(step: Step): void;
  dispose(): void;
}
/** 全部載完才回傳 */
export type ShowMaker = (view: HTMLElement, settings: Settings, step: Step, progress: (text: string) => void) => Promise<Show>;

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
  const { me, titles } = story.chapter;

  const veil = h('div', { class: 'veil' });
  const view = h('div', { class: 'view', 'aria-hidden': 'true' }, veil);
  const title = h('strong');
  const date = h('time');
  const docs = button('案卷', () => {
    sound.play([{ id: 'paper', at: 0 }]);
    open('案卷', docsBody(story, step.game, () => { o.onStep(step.game); dot(); }));
  });
  const dot = () => {
    const some = unread(story, step.game).length > 0;
    docs.classList.toggle('dot', some);
    docs.setAttribute('aria-label', some ? '案卷，有還沒看過的文件' : '案卷');
  };
  const top = h('header', { class: 'top' }, h('div', {}, title, date),
    docs,
    button('紀錄', () => { open('紀錄', logBody(step.game, story.chapter)); const b = root.querySelector('.sheet .body'); if (b) b.scrollTop = b.scrollHeight; }),
    button('設定', () => open('設定', settingsBody(settings, [button('回首頁', o.onHome, 'ghost')]))));
  const edge = h('div', { class: 'edge', hidden: true });
  const live = h('p', { class: 'sr', 'aria-live': 'polite' });
  let bottom = h('section', { 'aria-label': '對話與選項', class: 'bottom' });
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
  /** 勾選時按 Enter 送出。點空白處不算 */
  let submit: (() => void) | undefined;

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
    const { view: before } = step.game.state;
    step = to;
    if (!o.onStep(step.game) && !warned) {
      warned = true;
      toast('這個瀏覽器不能存檔，關掉後進度會消失。');
    }
    if (!step.node) { o.onEnd(step.game); return; }
    sound.enter(step.game.state.view.scene);
    sound.play(noises(before, step, settings.calm));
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
    date.dateTime = state.view.date.replace(' ', 'T');
    date.textContent = dateText(state.view.date);
    dot();

    const held = document.activeElement === document.body || bottom.contains(document.activeElement);
    const usable = visibleChoices(node, state);
    const choices = node.widget?.kind === 'objection' || node.widget?.kind === 'vote' ? usable : mix(usable, state.seed, node.id); // 異議、表決的按鈕位置固定
    const stops: (() => void)[] = [];
    stop = () => { for (const s of stops.splice(0)) s(); };
    advance = undefined;
    pick = () => {};
    submit = undefined;

    const law = node.law?.length ? button('法條', () => open('法條', lawBody(node.law!)), 'ghost') : undefined;
    // 程序選單裡「時機對」和「時機不對」的字一樣，條號也要一樣，才看不出差別
    const lawOf = (c: Choice) => node.choices!.find((x) => x.text === c.text)!.law;
    const list = h('ol', { class: 'choices', tabindex: '-1', 'aria-label': '選項' }, ...choices.map((c, i) => h('li', {},
      h('button', { type: 'button', onclick: () => pick(i) }, h('b', {}, String(i + 1)), h('span', {}, c.text), h('small', {}, lawOf(c).join('、'))))));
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
      const { nodes, left } = objectionText(node.widget, titles);
      live.textContent = '';
      fresh = h('section', { 'aria-label': '對話與選項', class: 'bottom pick objection' }, h('div', { class: 'say', role: 'alert' }, ...nodes), list);
      bottom.replaceWith(fresh);
      bottom = fresh;
      showChoices();
      stops.push(countdown(seconds, edge, left, {
        paused: () => sheet !== undefined || document.hidden, enabled: () => settings.value.timer, onLate: () => go(choose(BOOK, step.game, late)),
      }));
    } else if (node.widget?.kind === 'warrant') {
      const { form } = node.widget;
      const paper = warrantPaper(form, node.id, (id) => state.choices.filter((c) => c.node === id).at(-1)?.choice, (c) => test(c, state), (t) => fill(t, state));
      live.textContent = node.text ?? '';
      fresh = h('section', { 'aria-label': '對話與選項', class: `bottom pick form${state.view.cam === 'asked' ? ' beside' : ''}` }, h('div', { class: 'say', tabindex: '0', 'aria-label': form.title }, paper, law && h('p', { class: 'slip-law' }, law)), list);
      bottom.replaceWith(fresh);
      bottom = fresh;
      showChoices();
    } else if (node.widget?.kind === 'clock' || node.widget?.kind === 'cards') {
      const since = performance.now();
      const fast = () => performance.now() - since < GUARD_MS;
      const done = (id: string, log: string) => go(choose(BOOK, step.game, id, [{ log }]));
      live.textContent = node.text ?? '';
      let first: HTMLElement;
      if (node.widget.kind === 'clock') {
        const c = clockPanel(node.text ?? '', node.widget, CUSTODY_HOURS, law, done);
        fresh = c.panel;
        first = c.list;
      } else {
        const c = cardsPanel(node.text ?? '', node.widget, (x) => test(x, state), law, done);
        fresh = c.panel;
        first = c.list;
        pick = c.toggle;
        submit = c.submit;
      }
      fresh.addEventListener('click', (e) => { if (fast()) { e.stopPropagation(); e.preventDefault(); } }, true);
      bottom.replaceWith(fresh);
      bottom = fresh;
      if (held) first.focus({ preventScroll: true });
    } else {
      const text = [...(node.text ?? '')];
      const shown = h('span');
      const rest = h('span', { class: 'rest' }, text.join(''));
      const who = node.who && person(node.who, node.who === me, titles);
      const id = node.widget?.kind === 'vote' ? node.widget.of : node.board;
      const votes = id && board(state, id);
      const say = h('div', { class: 'say' },
        votes && ballot(votes),
        who && h('p', { class: 'name' }, h('b', { class: `plate${who.judge ? ' judge' : ''}` }, who.plate), who.title, node.native && '（經通譯）', node.voice && (state.view.screen === 'video' ? '（視訊）' : '（只聽得到聲音）')),
        node.native && h('p', { class: 'native', lang: 'vi', 'aria-hidden': 'true' }, node.native),
        h('p', { class: !who && 'narrate', 'aria-hidden': 'true' }, shown, rest));
      live.textContent = `${votes ? `${votes.title}。${votes.rows.map((r) => `${r.name}：${r.text}`).join('；')}。` : ''}${who ? `${who.plate}：` : ''}${node.text ?? ''}`;
      const forward = button('繼續', () => advance?.(), 'go');
      const foot = h('div', { class: 'foot' }, law, node.choices ? undefined : forward);
      // 有東西要看的格，手機橫放時對話框排矮一點
      const { view } = state;
      const look = LOOKS[view.cam] || Object.keys(view.held).length || Object.keys(view.items).length;
      list.hidden = true;
      fresh = h('section', { 'aria-label': '對話與選項', class: `bottom${node.choices ? ' pick' : look ? ' look' : ''}${node.widget?.kind === 'vote' ? ' vote' : ''}${node.board ? ' tally' : ''}` }, say, node.choices ? list : foot);
      if (node.choices && law) say.append(h('p', { class: 'side' }, law));
      bottom.replaceWith(fresh);
      bottom = fresh;

      let done = false;
      let timer: ReturnType<typeof setInterval> | undefined;
      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(timer);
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
        timer = setInterval(() => {
          if (settings.calm) { finish(); return; }
          const n = Math.floor(((performance.now() - began) / 1000) * CHARS_PER_SECOND);
          if (n >= text.length) { finish(); return; }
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
    if (enter && !(e.target as Element).closest?.('button,a')) { e.preventDefault(); (submit ?? advance)?.(); }
    if (/^[1-9]$/.test(e.key) && !e.repeat) pick(Number(e.key) - 1);
  };
  addEventListener('keydown', key);

  function begin() {
    if (begun || closed) return;
    begun = true;
    if (step.node) render(step.node);
  }
  async function prepare(make: ShowMaker) {
    const status = h('p', { role: 'status' }, '場景準備中…');
    const skip = button('先看文字', begin, 'ghost');
    bottom.replaceChildren(h('div', { class: 'say' }, status), h('div', { class: 'foot' }, skip));
    skip.focus({ preventScroll: true });
    try {
      const s = await make(view, settings, step, (t) => { status.textContent = t; });
      if (closed) { s.dispose(); return; }
      s.restore(step);
      show = s;
      if (s.warning) toast(s.warning);
    } catch (e) {
      console.error(e);
      if (!closed) toast('3D 畫面沒有載入，改用文字進行。');
    }
    begin();
  }
  title.textContent = step.game.state.view.step;
  o.onStep(step.game);
  sound.enter(step.game.state.view.scene);
  if (!step.node) o.onEnd(step.game);
  else if (o.makeShow) void prepare(o.makeShow);
  else begin();

  return () => {
    closed = true;
    sound.leave();
    stop();
    sheet?.close();
    removeEventListener('keydown', key);
    show?.dispose();
  };
}
