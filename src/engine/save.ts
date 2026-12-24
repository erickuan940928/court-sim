// 存檔（ENGINE G3）。儲存空間由外面給，讀寫都不會丟出錯誤。
import type { Book, Game } from './engine.ts';

export const SAVE_VERSION = 1;
export interface Box { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
export type Loaded = { ok: Game } | { ok?: undefined; problem: 'none' | 'broken' };

const NOW = 'court-sim.save';
const startKey = (chapter: string) => `court-sim.start.${chapter}`;
const OPTIONS = 'court-sim.settings';
const bag = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export class Saves {
  private readonly box: () => Box;
  private readonly book: Book;
  /** box 是函式：有些瀏覽器光是讀取 localStorage 就會丟出錯誤 */
  constructor(box: () => Box, book: Book) { this.box = box; this.book = book; }

  /** 回傳有沒有存成功 */
  save(game: Game): boolean { return this.put(NOW, { version: SAVE_VERSION, game }); }
  load(): Loaded { return this.parse(NOW); }
  clear() { try { this.box().removeItem(NOW); } catch { /* 沒有儲存空間 */ } }

  /** 章節起點：從章節選單重來時用 */
  saveStart(game: Game) { this.put(startKey(game.chapter), { version: SAVE_VERSION, game }); }
  loadStart(chapter: string): Loaded { return this.parse(startKey(chapter)); }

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
    const { chapter, node, state, log } = v.game;
    if (typeof chapter !== 'string' || typeof node !== 'string' || !Array.isArray(log) || !bag(state)) return { problem: 'broken' };
    if (!bag(state.view) || !bag(state.view.seats) || !bag(state.view.posture) || !bag(state.view.mood) || !bag(state.stance) || !Array.isArray(state.choices)) return { problem: 'broken' };
    const story = this.book.stories.find((s) => s.chapter.id === chapter);
    if (!story || (node !== 'END' && !story.nodes.some((n) => n.id === node))) return { problem: 'broken' };
    const known = (c: unknown) => bag(c) && typeof c.node === 'string' && this.book.storyOf(c.node)?.nodes.find((n) => n.id === c.node)?.choices?.some((x) => x.id === c.choice);
    if (!state.choices.every(known)) return { problem: 'broken' };
    return { ok: v.game as unknown as Game };
  }
}
