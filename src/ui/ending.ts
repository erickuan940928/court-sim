// 結局頁（來自 docs/samples/widgets.ts，規則在 ENGINE G6）。放在整頁的 <main class="page ending"> 裡
import type { State } from '../engine/state.ts';
import type { Choice, Cond, Ending } from '../engine/types.ts';
import { fill } from '../engine/state.ts';
import { epilogue, live } from '../rules/verdict.ts';
import { h } from './dom.ts';
import { told } from '../content/deck.ts';
import { toldM, type Clues } from '../rules/card.ts';

export interface EndingInput {
  state: State;
  ending: Ending;
  test: (c: Cond) => boolean;
  /** 正式章節，照順序 */
  chapters: { id: string; title: string }[];
  choiceOf: (node: string, choice: string) => Choice | undefined;
  cite: (law: string) => string;
  day: (date: string) => string;
  verdictName: Record<string, string>;
  /** 「再玩一次」的按鈕 */
  menu: HTMLElement;
}

export function endingPage({ state, ending, test, chapters, choiceOf, cite, day, verdictName, menu }: EndingInput): HTMLElement[] {
  const story = epilogue(state);
  const alive = live(state);
  const tag = (laws: string[]) => laws.length > 0 && h('small', {}, laws.map(cite).join('、'));
  const courts = h('ol', { class: 'courts' }, ...story.courts.map((c) => h('li', {},
    h('h3', {}, c.court, h('time', { datetime: c.date }, day(c.date))), h('p', {}, c.result), Boolean(c.why) && h('p', { class: 'why' }, c.why), tag(c.law))));

  // 真相按了才放進畫面，之前連隱藏的文字都沒有
  const truth = ending.truth[state.truth];
  const show = h('button', { type: 'button', class: 'go', onclick: () => {
    const night = h('div', { class: 'night', tabindex: '-1' }, h('h3', {}, truth.title), ...truth.body.map((t) => h('p', {}, t)),
      h('p', { class: 'match' }, ending.match.find((m) => test(m.if))!.text), h('p', { class: 'close' }, ending.close));
    show.replaceWith(night);
    night.focus({ preventScroll: true });
  } }, ending.show ?? '看那天晚上發生了什麼事');

  // 書記官線：法庭上說的，和玩家寫的（P14c）
  const head = ending.recordHead ?? { title: '你寫的筆錄', note: '先列法庭上說的話，再列你當時打進去的字。後來更正過的，也列出原來寫的。', said: '說的', wrote: '寫的', same: '有記到', other: '不一樣' };
  const record = ending.record && h('section', { class: 'record' }, h('h2', {}, head.title), h('p', { class: 'note' }, head.note),
    h('ol', {}, ...ending.record.filter((r) => !r.if || test(r.if)).map((r) => h('li', { class: test(r.same) ? 'same' : 'other' }, h('h3', {}, r.who, h('span', {}, test(r.same) ? head.same : head.other)),
      h('div', {}, h('p', {}, h('small', {}, head.said), r.said), h('p', {}, h('small', {}, head.wrote), fill(r.wrote, state)))))));

  // 這一局抽到的變化（P16a）。和真相無關，放在真相後面
  const cards = state.f['m3'] ? toldM(state.f['m'] as Clues) : told(state.f);
  const review = chapters.map(({ id, title }) => {
    const mine = state.choices.filter((c) => c.node.startsWith(`${id}.`));
    if (!mine.length) return h('p', { class: 'note' }, `${title}：這次沒有玩，用的是預設狀態。`);
    const of = (v: string) => mine.filter((c) => c.verdict === v);
    const own = of('discretion');
    const row = (c: State['choices'][number]) => {
      const x = choiceOf(c.node, c.choice);
      return x && h('li', {}, h('p', { class: 'where' }, `${c.step}　${day(c.date)}`), h('p', {}, x.text), Boolean(c.note) && h('p', { class: 'picked' }, c.note!),
        h('span', { class: `v ${c.verdict}` }, verdictName[c.verdict]!), h('p', {}, x.why),
        Boolean(x.err) && !alive.some((e) => e.node === c.node && e.code === x.err) && h('p', { class: 'fixed' }, '後來再開辯論，已經補正。'), tag(x.law));
    };
    const wrong = mine.filter((c) => c.verdict === 'illegal' || c.verdict === 'flaw');
    const count = [of('illegal').length > 0 && `違法 ${of('illegal').length}`, of('flaw').length > 0 && `有瑕疵 ${of('flaw').length}`].filter(Boolean).join('、') || '沒有問題';
    return h('details', { class: 'review' }, h('summary', {}, h('b', {}, title), h('span', {}, count)),
      wrong.length > 0 && h('ol', {}, ...wrong.map(row)),
      h('p', { class: 'note' }, `妥適 ${of('ok').length} 件。${own.length ? `留給你裁量的 ${own.length} 件，沒有標準答案：` : ''}`),
      own.length > 0 && h('ul', { class: 'own' }, ...own.map((c) => h('li', {}, `${c.step}：${choiceOf(c.node, c.choice)?.text ?? ''}`))));
  });

  return [h('h1', {}, '判決之後'),
    h('section', { 'aria-label': '判決與上級審' }, courts, ...story.notes.map((n) => h('p', { class: 'note' }, n)), story.law.length > 0 && h('p', { class: 'note' }, story.law.map(cite).join('、'))),
    ...(record ? [record] : []),
    h('section', { class: 'truth' }, h('h2', {}, '真相'), show),
    ...(cards.length ? [h('section', {}, h('h2', {}, '這一局不一樣的地方'), h('p', { class: 'note' }, '每一局會遇到的事不完全相同，和真相沒有關係。'), h('ul', {}, ...cards.map((t) => h('li', {}, t))))] : []),
    h('section', {}, h('h2', {}, '程序檢討'), ...review),
    h('section', {}, h('h2', {}, '再玩一次'), menu)];
}
