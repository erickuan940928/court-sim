// 整頁：首頁、章節選單、製作名單、檢討
import { BOOK } from '../content/story.ts';
import { test } from '../engine/state.ts';
import { chapterAfter, fits, type Game } from '../engine/engine.ts';
import type { Loaded, Saves } from '../engine/save.ts';
import type { Chapter, Verdict } from '../engine/types.ts';
import { lawName } from '../rules/law.ts';
import { button, dateText, h } from './dom.ts';
import { endingPage } from './ending.ts';
import type { Settings } from './options.ts';
import { openSheet, settingsBody } from './sheets.ts';

export const DISCLAIMER = '本遊戲為教學模擬，案件純屬虛構，不是法律意見。';
const VERDICT: Record<Verdict, string> = { ok: '妥適', flaw: '有瑕疵', illegal: '違法', discretion: '裁量' };

export interface Nav {
  home: () => void; chapters: () => void; credits: () => void;
  resume: (game: Game) => void;
  /** 開始一章；onward 是從上一章接著玩 */
  begin: (chapter: string, onward?: boolean) => void;
}

function page(root: HTMLElement, cls: string, ...children: (Node | false | undefined)[]) {
  const main = h('main', { class: `page ${cls}`, tabindex: '-1' }, ...children);
  const game = h('div', { class: 'game' }, main);
  root.replaceChildren(game);
  main.focus({ preventScroll: true });
  return game;
}
const note = (text = DISCLAIMER) => h('p', { class: 'note' }, text);

/** 作者的入口：三秒內按標題七下。畫面上不提示，一般玩家不會發現 */
function secret(title: HTMLElement) {
  let taps: number[] = [];
  title.addEventListener('click', () => {
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < 3000), now];
    if (taps.length >= 7) location.hash = 'dev-author';
  });
  return title;
}

/** 作者工具（#dev-author）：從預設狀態試玩，不讀也不蓋掉存檔 */
export function showAuthor(root: HTMLElement, nav: Nav, tools: { fresh: (chapter: string) => void; node: (id: string) => void }) {
  page(root, '', h('h1', {}, '作者工具'), note('從預設狀態開始，不會動到你的存檔。玩到一半離開，進度不會留下來。玩完按「下一章」，就回到一般的玩法，會存檔。'),
    h('section', { class: 'menu' }, h('h2', {}, '死刑執行'), button('從收到執行令開始', () => tools.node('A6.exec.010'), 'go'), button('直接到刑場', () => tools.node('A6.exec.174')), button('從求刑開始', () => tools.node('A6.pen.020')), button('被告：從執行那天開始', () => tools.node('S6.day.010')), button('被告：直接到刑場', () => tools.node('S6.cham.010'))),
    ...LINES.map((x) => h('section', { class: 'menu' }, h('h2', {}, `${x.kase ? '一張提款卡，' : ''}${x.name}：從預設狀態開始`), ...BOOK.stories.map((s) => s.chapter).filter((c) => c.order >= 1 && c.case === x.kase && c.line === x.line).map((c) => button(c.title, () => tools.fresh(c.id))))),
    h('div', { class: 'menu' }, button('回首頁', nav.home)));
}

/** 兩個案件（P17a）。id 不寫＝印刷廠命案 */
type CaseId = Chapter['case'];
const CASES: { id: CaseId; name: string; about: string; intro: string; roles: [text: string, brief: string, line: Chapter['line']][] }[] = [
  { id: undefined, name: '印刷廠命案', about: '兩個人死在印刷廠裡。六個職務，每一個都玩得到結局。', intro: '同一件殺人案，選一個人，從他的位子走一遍。每個決定都會留下紀錄。',
    roles: [['當法官', '開庭、評議、寫判決。玩得到結局。', undefined], ['當檢察官', '偵辦、起訴、出庭。玩得到結局。', 'prosecutor'], ['當辯護人', '接見、開庭、辯論，一直到判決確定。', 'defender'],
      ['當被告', '只有你知道那天晚上發生了什麼。玩得到結局。', 'defendant'], ['當書記官', '不能決定結果，但是要寫下一切。玩得到結局。', 'clerk'], ['當國民法官', '你在花店上班，有一天要去決定別人有沒有罪。玩得到結局。', 'juror']] },
  { id: 'card', name: '一張提款卡', about: '他把提款卡寄給陌生人，帳戶被拿去騙人。他知道嗎？目前可以當法官，玩第一章。', intro: '有人想借錢，寄出了自己的提款卡。幾天後，另一個人的十二萬元不見了。',
    roles: [['當法官', '一個人審，沒有人可以商量。先做好第一章，後面還在製作。', undefined]] },
];
const inCase = (id: CaseId, line: Chapter['line']) => BOOK.stories.map((s) => s.chapter).filter((c) => c.order >= 1 && c.case === id && c.line === line);
const role = (text: string, brief: string, go: () => void, cls?: string) => { const b = button(text, go, cls); b.classList.add('role'); b.append(h('small', {}, brief)); return b; };
/** 「繼續」的按鈕；沒有存檔就沒有 */
function goOn(nav: Nav, saves: Saves, id: CaseId, name = '') {
  const old = saves.load(id).ok; if (!old) return undefined;
  const { chapter, ending } = BOOK.story(old.chapter), text = old.node === 'END' ? (ending ? '看結局' : `看檢討：${chapter.title}`) : `繼續：${chapter.title}`;
  const b = button(text, () => nav.resume(old), 'go'); if (name) b.append(h('small', {}, name)); return b;
}

export function showHome(root: HTMLElement, nav: Nav, saves: Saves, settings: Settings) {
  const saved = CASES.map((x): Loaded => saves.load(x.id)), going = CASES.map((x) => goOn(nav, saves, x.id, x.name)).filter((b) => b !== undefined);
  const practice = BOOK.stories.find((s) => s.chapter.order === 0)!.chapter;
  const game = page(root, 'home',
    h('img', { class: 'hero', src: `${import.meta.env.BASE_URL}ui/home.webp`, alt: '從審判長的位子看出去：法庭裡的人都站著，等你開庭。' }),
    secret(h('h1', {}, '刑事法庭模擬器')),
    h('p', {}, '先選一個案件，再選要當誰。'),
    saved.some((x) => !x.ok && x.problem === 'broken') && h('p', { class: 'note', role: 'alert' }, '之前的存檔和現在的版本不合，請重新開始。'),
    h('div', { class: 'menu two' },
      ...going,
      ...CASES.map((x, i) => role(x.name, x.about, () => showCase(root, nav, saves, x), going.length || i ? undefined : 'go')),
      button('章節', nav.chapters),
      button('參觀法庭', () => { location.hash = 'dev-court'; }),
      button('參觀偵查庭', () => { location.hash = 'dev-inquiry'; }),
      button('練習：第一次開庭', () => nav.begin(practice.id)),
      button('設定', () => openSheet(game, '設定', settingsBody(settings))),
      button('製作名單', nav.credits)),
    note());
}

/** 選了案件以後，再選職務 */
function showCase(root: HTMLElement, nav: Nav, saves: Saves, kase: (typeof CASES)[number]) {
  const go = goOn(nav, saves, kase.id), from = go ? '從頭開始' : '開始';
  page(root, '', h('h1', {}, kase.name), h('p', {}, kase.intro),
    h('div', { class: 'menu two' }, go, ...kase.roles.map(([text, brief, line], i) => role(`${from}：${text}`, brief, () => nav.begin(inCase(kase.id, line)[0]!.id), go || i ? undefined : 'go'))),
    h('div', { class: 'menu' }, button('章節', nav.chapters), button('換一個案件', nav.home)), note());
}

/** 章節選單：先選職務，再選第幾章。法官有兩條路線，分開列 */
const LINES = [
  { kase: undefined, line: undefined, name: '法官', about: '三位法官、國民法官兩條路線，都玩得到結局', groups: [[undefined, '共同的章節'], ['ordinary', '由三位法官審理'], ['citizen', '由國民法官一起審判']] },
  { kase: undefined, line: 'prosecutor', name: '檢察官', about: '共六章，第五章起有兩條路線', groups: [[undefined, '共同的章節'], ['citizen', '由國民法官一起審判'], ['ordinary', '由三位法官審理']] },
  { kase: undefined, line: 'defender', name: '辯護人', about: '共六章，第五章起有兩條路線', groups: [[undefined, '共同的章節'], ['citizen', '由國民法官一起審判'], ['ordinary', '由三位法官審理']] },
  { kase: undefined, line: 'defendant', name: '被告', about: '共六章，第五章起有兩條路線', groups: [[undefined, '共同的章節'], ['citizen', '由國民法官一起審判'], ['ordinary', '由三位法官審理']] },
  { kase: undefined, line: 'clerk', name: '書記官', about: '共三章，玩得到結局', groups: [[undefined, '']] },
  { kase: undefined, line: 'juror', name: '國民法官', about: '共四章，玩得到結局', groups: [[undefined, '']] },
  { kase: 'card', line: undefined, name: '法官', about: '一位法官獨自審理。第一章已經可以玩', groups: [[undefined, '']] },
] as const;

export function showChapters(root: HTMLElement, nav: Nav, saves: Saves) {
  page(root, '', h('h1', {}, '章節'), h('p', {}, '要玩哪一個職務？'),
    ...CASES.map((kase) => {
      const old = saves.load(kase.id).ok, now = old && BOOK.story(old.chapter).chapter;
      return h('section', { class: 'menu', 'aria-label': kase.name }, h('h2', {}, kase.name), ...LINES.filter((x) => x.kase === kase.id).map((x) => {
        const b = button(x.name, () => showRole(root, nav, saves, x, inCase(x.kase, x.line)));
        b.append(h('small', {}, now && now.order >= 1 && now.line === x.line ? `上次玩到：${now.title}` : x.about));
        return b;
      }));
    }), h('div', { class: 'menu' }, button('回首頁', nav.home)));
}

function showRole(root: HTMLElement, nav: Nav, saves: Saves, role: (typeof LINES)[number], chapters: Chapter[]) {
  page(root, '', h('h1', {}, `${role.name}的章節`),
    ...role.groups.map(([route, title]) => h('section', { class: 'menu', 'aria-label': title || role.name }, Boolean(title) && h('h2', {}, title),
      ...chapters.filter((c) => c.route === route).map((chapter) => {
        const b = button(chapter.title, () => nav.begin(chapter.id));
        b.append(h('small', {}, chapter.brief));
        // 第一章每次都是全新的，不必註明
        if (chapter.after) {
          const played = saves.loadStart(chapter.id).ok;
          const before = saves.before(chapter.id);
          if (!played && before && !fits(chapter, before)) b.append(h('small', {}, chapter.path!.note));
          b.append(h('small', {}, played ? '玩過了，從你當時的狀態重來。' : before ? '還沒玩過，從你上一章的結果開始。' : '還沒玩過，從預設狀態開始。'));
        }
        return b;
      }))),
    h('div', { class: 'menu' }, button('換一個職務', nav.chapters), button('回首頁', nav.home)),
    note('重玩會蓋掉目前的進度。'));
}

/** 只列這一章的決定，同一個步驟、同一次開庭放在一起 */
export function showReview(root: HTMLElement, nav: Nav, game: Game) {
  const story = BOOK.story(game.chapter);
  const groups: { step: string; date: string; items: HTMLElement[] }[] = [];
  for (const c of game.state.choices) {
    const choice = story.nodes.find((n) => n.id === c.node)?.choices?.find((x) => x.id === c.choice);
    if (!choice) continue;
    let g = groups.at(-1);
    if (g?.step !== c.step || g.date !== c.date) groups.push(g = { step: c.step, date: c.date, items: [] });
    g.items.push(h('li', {}, h('p', {}, choice.text), c.note && h('p', { class: 'picked' }, c.note), h('span', { class: `v ${choice.verdict}` }, VERDICT[choice.verdict]), h('p', {}, choice.why),
      h('small', {}, choice.law.map(lawName).join('、'))));
  }
  const after = chapterAfter(BOOK, game);
  page(root, '', h('h1', {}, '這次的決定'), note('法律留給法官裁量的事沒有標準答案，只列出你的選擇和依據。'),
    ...groups.map((g) => h('section', { class: 'review' }, h('h2', {}, g.step, h('time', { datetime: g.date.replace(' ', 'T') }, dateText(g.date))), h('ol', {}, ...g.items))),
    after ? after.note !== undefined && note(after.note) : note('後面的章節還在製作。'),
    h('div', { class: 'menu' }, after && button(after.go, () => nav.begin(after.chapter.id, true), 'go'),
      button('再玩一次', () => nav.begin(game.chapter), after ? undefined : 'go'), button('回首頁', nav.home)), note());
}

/** 最後一章走完：判決與上級審、真相、程序檢討、再玩一次（ENGINE G6） */
export function showEnding(root: HTMLElement, nav: Nav, game: Game) {
  // 只列共用的章節和這次走的路線
  const formal = BOOK.stories.map((s) => s.chapter).filter((c) => c.order >= 1 && c.case === BOOK.story(game.chapter).chapter.case && c.line === BOOK.story(game.chapter).chapter.line && (!c.route || c.route === game.state.route));
  page(root, 'ending', ...endingPage({
    state: game.state, ending: BOOK.story(game.chapter).ending!, test: (c) => test(c, game.state), chapters: formal,
    choiceOf: (node, choice) => BOOK.node(node).choices?.find((c) => c.id === choice), cite: lawName, day: dateText, verdictName: VERDICT,
    menu: h('div', { class: 'menu' }, button('從第一章重新開始', () => nav.begin(formal[0]!.id), 'go'), button('選一章重玩', nav.chapters), button('回首頁', nav.home)),
  }), note());
}

export function showCredits(root: HTMLElement, nav: Nav) {
  const license = h('pre', { tabindex: '0' });
  page(root, '', h('h1', {}, '製作名單與授權'),
    h('p', {}, '法庭牆上的司法院標誌、偵查庭牆上的法務部標誌，只用來呈現場景。本遊戲不是這兩個機關製作的，和它們沒有關係。'),
    h('p', {}, '人物模型與動作：Microsoft Rocketbox，MIT 授權，Copyright (c) 2020 Microsoft。'),
    h('p', {}, '法庭貼圖：Poly Haven，CC0。'),
    h('p', {}, '法條原文：全國法規資料庫。'),
    h('p', {}, h('a', { href: '#dev-cast' }, '查看全部角色')),
    h('div', { class: 'menu' }, button('回首頁', nav.home)), license, note());
  fetch(`${import.meta.env.BASE_URL}models/LICENSE-Rocketbox.md`)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
    .then((t) => { license.textContent = t; }, () => { license.textContent = '授權全文暫時無法載入，檔案位於 models/LICENSE-Rocketbox.md。'; });
}
