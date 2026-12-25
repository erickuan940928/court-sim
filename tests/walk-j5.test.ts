// 開發網址 #dev-node-：第五章每一格都找得到路。比較慢，獨立一個檔案平行跑
import { expect, it } from 'vitest';
import { nodes } from '../src/content/j5.ts';
import { BOOK } from '../src/content/story.ts';
import { walkTo } from '../src/engine/engine.ts';

it('每一格都找得到路', () => { for (const n of nodes) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); }, 120000);
