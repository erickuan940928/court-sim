// 整頁：首頁、章節選單、製作名單、檢討
import { BOOK } from '../content/story.ts';
import type { Game } from '../engine/engine.ts';
import type { Loaded, Saves } from '../engine/save.ts';
import type { Verdict } from '../engine/types.ts';
import { lawName } from '../rules/law.ts';
import { button, h } from './dom.ts';
import type { Settings } from './options.ts';
import { openSheet, settingsBody } from './sheets.ts';

export const DISCLAIMER = '本遊戲為教學模擬，案件純屬虛構，不是法律意見。';
const VERDICT: Record<Verdict, string> = { ok: '妥適', flaw: '有瑕疵', illegal: '違法', discretion: '裁量' };

export interface Nav {
  home: () => void; chapters: () => void; credits: () => void;
  resume: (game: Game) => void;
  /** 從章節起點開始 */
  begin: (chapter: string) => void;
}

function page(root: HTMLElement, cls: string, ...children: (Node | false | undefined)[]) {
  const main = h('main', { class: `page ${cls}`, tabindex: '-1' }, ...children);
  const game = h('div', { class: 'game' }, main);
  root.replaceChildren(game);
  main.focus({ preventScroll: true });
  return game;
}
const note = (text = DISCLAIMER) => h('p', { class: 'note' }, text);

export function showHome(root: HTMLElement, nav: Nav, saves: Saves, settings: Settings) {
  const saved: Loaded = saves.load();
  const first = BOOK.stories[0]!.chapter;
  const old = saved.ok;
  const title = old && BOOK.story(old.chapter).chapter.title;
  const over = old?.node === 'END';
  const game = page(root, 'home',
    h('img', { class: 'hero', src: `${import.meta.env.BASE_URL}ui/home.webp`, alt: '從審判長的位子看出去：法庭裡的人都站著，等你開庭。' }),
    h('h1', {}, '刑事法庭模擬器'),
    h('p', {}, '你是審判長。開庭、訊問、處理異議，每個決定都會留下紀錄。'),
    !old && saved.problem === 'broken' && h('p', { class: 'note', role: 'alert' }, '之前的存檔和現在的版本不合，請重新開始。'),
    h('div', { class: 'menu two' },
      old && button(over ? `看檢討：${title}` : `繼續：${title}`, () => nav.resume(old), 'go'),
      button(`${old ? '從頭開始' : '開始'}：${first.title}`, () => nav.begin(first.id), old ? undefined : 'go'),
      button('章節', nav.chapters),
      button('參觀法庭', () => { location.hash = 'dev-court'; }),
      button('設定', () => openSheet(game, '設定', settingsBody(settings))),
      button('製作名單', nav.credits)),
    note());
}

export function showChapters(root: HTMLElement, nav: Nav, saves: Saves) {
  page(root, '', h('h1', {}, '章節'),
    h('div', { class: 'menu' },
      ...BOOK.stories.map(({ chapter }) => {
        const b = button(chapter.title, () => nav.begin(chapter.id));
        b.append(h('small', {}, saves.loadStart(chapter.id).ok ? '玩過了，從你當時的狀態重來' : '還沒玩過，從預設狀態開始'));
        return b;
      }),
      button('回首頁', nav.home)),
    note('重玩會蓋掉目前的進度。'));
}

export function showReview(root: HTMLElement, nav: Nav, game: Game) {
  const story = BOOK.story(game.chapter);
  const items = game.state.choices.filter((c) => story.nodes.some((n) => n.id === c.node)).map((c) => {
    const choice = BOOK.node(c.node).choices!.find((x) => x.id === c.choice)!;
    return h('li', {}, h('p', {}, choice.text), h('span', { class: `v ${choice.verdict}` }, VERDICT[choice.verdict]), h('p', {}, choice.why),
      h('small', {}, choice.law.map(lawName).join('、')));
  });
  page(root, '', h('h1', {}, '這次的決定'), note('法律留給法官裁量的事沒有標準答案，只列出你的選擇和依據。'),
    h('ol', { class: 'review' }, ...items),
    h('div', { class: 'menu' }, button('再玩一次', () => nav.begin(game.chapter), 'go'), button('回首頁', nav.home)), note());
}

export function showCredits(root: HTMLElement, nav: Nav) {
  const license = h('pre', { tabindex: '0' });
  page(root, '', h('h1', {}, '製作名單與授權'),
    h('p', {}, '人物模型與動作：Microsoft Rocketbox，MIT 授權，Copyright (c) 2020 Microsoft。'),
    h('p', {}, '法庭貼圖：Poly Haven，CC0。'),
    h('p', {}, '法條原文：全國法規資料庫。'),
    h('p', {}, h('a', { href: '#dev-cast' }, '查看全部角色')),
    h('div', { class: 'menu' }, button('回首頁', nav.home)), license, note());
  fetch(`${import.meta.env.BASE_URL}models/LICENSE-Rocketbox.md`)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
    .then((t) => { license.textContent = t; }, () => { license.textContent = '授權全文暫時無法載入，檔案位於 models/LICENSE-Rocketbox.md。'; });
}
