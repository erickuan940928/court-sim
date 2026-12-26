import './ui/style.css';
import './ui/game.css';
import { BOOK } from './content/story.ts';
import { resume, start, walkTo, type Game, type Step } from './engine/engine.ts';
import { Saves } from './engine/save.ts';
import { Settings } from './ui/options.ts';
import { showAuthor, showChapters, showCredits, showEnding, showHome, showReview, type Nav } from './ui/pages.ts';
import { play } from './ui/play.ts';
import { devPage, sameNode } from './ui/route.ts';

const app = document.querySelector<HTMLElement>('#app')!;
const saves = new Saves(() => localStorage, BOOK);
const settings = new Settings(saves);

let leave = () => {};
/** 換畫面前先清掉上一個 */
function screen(show: () => (() => void) | void) {
  leave();
  leave = () => {};
  leave = show() ?? (() => {});
}

const nav: Nav = {
  home: () => { if (location.hash.startsWith('#dev-') || devPage(location.search, location.hash)) location.hash = 'home'; else screen(() => showHome(app, nav, saves, settings)); },
  chapters: () => screen(() => showChapters(app, nav, saves)),
  credits: () => screen(() => showCredits(app, nav)),
  resume: (game) => run(resume(BOOK, game)),
  begin: (chapter, onward) => {
    // 練習不蓋掉正式章節的進度
    const old = saves.load().ok;
    const keep = BOOK.story(chapter).chapter.order > 0 || !old || BOOK.story(old.chapter).chapter.order === 0;
    run(saves.begin(chapter, onward), keep);
  },
};
function run(first: Step, keep = true) {
  const review = (game: Game) => screen(() => (BOOK.story(game.chapter).ending ? showEnding : showReview)(app, nav, game));
  if (!first.node) review(first.game);
  else screen(() => play(app, { first, settings, makeShow: async (...a) => (await import('./ui/show.ts')).makeShow(...a), onStep: (g) => !keep || saves.save(g), onEnd: (g) => { if (keep) saves.saveResult(g); review(g); }, onHome: nav.home }));
}

/** 檢查用：自動走到那一格，不動玩家的存檔 */
function node(typed: string) {
  const id = BOOK.stories.flatMap((s) => s.nodes).find((n) => sameNode(n.id, typed))?.id;
  const step = id && walkTo(BOOK, id);
  if (step) run(resume(BOOK, step.game), false);
  else app.textContent = `沒有這一格，或走不到：${typed}`;
}

async function route() {
  const dev = devPage(location.search, location.hash);
  if (dev?.page === 'cast') {
    const { showCast } = await import('./ui/dev-cast.ts');
    screen(() => showCast(app));
  } else if (dev?.page === 'court' || dev?.page === 'inquiry') {
    const where = dev.page;
    const { showCourt } = await import('./ui/dev-court.ts');
    screen(() => showCourt(app, where));
  } else if (dev?.page === 'props') {
    const { showProps } = await import('./ui/dev-props.ts');
    screen(() => showProps(app));
  } else if (dev?.page === 'author') {
    screen(() => showAuthor(app, nav, { fresh: (chapter) => run(start(BOOK, chapter), false), node }));
  } else if (dev?.page === 'node') node(dev.node!);
  else nav.home();
}

addEventListener('hashchange', () => void route());
void route();
