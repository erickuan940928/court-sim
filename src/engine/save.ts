// 存檔（ENGINE G3）。儲存空間由外面給，讀寫都不會丟出錯誤。
import { chapterBefore, drawSeed, resume, start, type Book, type Game, type Step } from './engine.ts';
import type { State } from './state.ts';

export const SAVE_VERSION = 2;
export interface Box { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
export type Loaded = { ok: Game } | { ok?: undefined; problem: 'none' | 'broken' };

/** 目前的進度，每個案件一份（P17a）。命案沿用原來的名稱，舊存檔不用搬 */
const nowKey = (kase?: string) => (kase ? `court-sim.save.${kase}` : 'court-sim.save');
const startKey = (chapter: string) => `court-sim.start.${chapter}`;
const resultKey = (chapter: string) => `court-sim.result.${chapter}`;
const OPTIONS = 'court-sim.settings';
const bag = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export class Saves {
  private readonly box: () => Box;
  private readonly book: Book;
  /** box 是函式：有些瀏覽器光是讀取 localStorage 就會丟出錯誤 */
  constructor(box: () => Box, book: Book) { this.box = box; this.book = book; }

  /** 回傳有沒有存成功 */
  save(game: Game): boolean { return this.put(nowKey(this.book.story(game.chapter).chapter.case), { version: SAVE_VERSION, game }); }
  load(kase?: string): Loaded { return this.parse(nowKey(kase)); }
  clear(kase?: string) { try { this.box().removeItem(nowKey(kase)); } catch { /* 沒有儲存空間 */ } }

  /** 章節起點：從章節選單重來時用 */
  saveStart(game: Game) { this.put(startKey(game.chapter), { version: SAVE_VERSION, game }); }
  loadStart(chapter: string): Loaded { return this.parse(startKey(chapter)); }

  /** 章節結果：走到 END 時的狀態，下一章從這裡接 */
  saveResult(game: Game) { this.put(resultKey(game.chapter), { version: SAVE_VERSION, game }); }
  loadResult(chapter: string): Loaded { return this.parse(resultKey(chapter)); }

  /** 開始一章，並留下章節起點。選項的順序每次重抽。示範和第一章每次都是全新的；onward 是從上一章接著玩，不沿用以前的起點 */
  begin(chapter: string, onward = false): Step {
    const { after } = this.book.story(chapter).chapter;
    const old = after && !onward ? this.loadStart(chapter).ok : undefined;
    if (old) {
      old.state.seed = drawSeed(Math.random);
      return resume(this.book, old);
    }
    const carry = this.before(chapter);
    const first = start(this.book, chapter, carry ? { carry } : { last: this.loadStart(chapter).ok?.state.f['deck'] });
    this.saveStart(first.game);
    return first;
  }

  /** 上一章結束時的狀態；沒玩過就沒有 */
  before(chapter: string): State | undefined {
    const last = chapterBefore(this.book, this.book.story(chapter).chapter);
    return last && this.loadResult(last.chapter.id).ok?.state;
  }

  saveOptions(options: object) { this.put(OPTIONS, options); }
  loadOptions(): Record<string, unknown> {
    const v = this.get(OPTIONS);
    return bag(v) ? v : {};
  }

  private put(key: string, value: unknown): boolean {
    try {
      this.box().setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  private get(key: string): unknown {
    try {
      const text = this.box().getItem(key);
      return text === null ? undefined : JSON.parse(text);
    } catch {
      return null;
    }
  }
  private parse(key: string): Loaded {
    const v = this.get(key);
    if (v === undefined) return { problem: 'none' };
    if (!bag(v) || v.version !== SAVE_VERSION || !bag(v.game)) return { problem: 'broken' };
    const { chapter, node, state, log, docs, seen } = v.game;
    if (typeof chapter !== 'string' || typeof node !== 'string' || !Array.isArray(log) || !Array.isArray(docs) || !Array.isArray(seen) || !bag(state)) return { problem: 'broken' };
    if (!bag(state.view) || !bag(state.view.seats) || !bag(state.view.posture) || !bag(state.view.mood) || !bag(state.stance) || !Array.isArray(state.choices)) return { problem: 'broken' };
    // P7 以前的存檔沒有物件
    state.view.held ??= {};
    state.view.items ??= {};
    if (!bag(state.view.held) || !bag(state.view.items)) return { problem: 'broken' };
    const story = this.book.stories.find((s) => s.chapter.id === chapter);
    if (!story || (node !== 'END' && !story.nodes.some((n) => n.id === node))) return { problem: 'broken' };
    const known = (c: unknown) => bag(c) && typeof c.node === 'string' && this.book.storyOf(c.node)?.nodes.find((n) => n.id === c.node)?.choices?.some((x) => x.id === c.choice);
    if (!state.choices.every(known)) return { problem: 'broken' };
    // P4 的存檔沒有 seed：照劇本的順序，玩到一半的人可以接著玩
    if (typeof state.seed !== 'number') state.seed = 0;
    return { ok: v.game as unknown as Game };
  }
}
