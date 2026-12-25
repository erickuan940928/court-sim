// 開發網址 #dev-node-：第五章每一格都找得到路。比較慢，拆成四個檔案平行跑，這是第 2 份
import { expect, it } from 'vitest';
import { nodes } from '../src/content/j5.ts';
import { BOOK } from '../src/content/story.ts';
import { walkTo } from '../src/engine/engine.ts';

it('每四格取一格，都找得到路', () => { nodes.forEach((n, i) => { if (i % 4 === 1) expect(walkTo(BOOK, n.id)?.entered, n.id).toContain(n.id); }); }, 120000);
