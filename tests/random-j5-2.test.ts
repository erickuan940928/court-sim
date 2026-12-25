// 從第二章隨機玩到結局共 3,000 次，拆成四個檔案平行跑
import { it } from 'vitest';
import { randomEnds } from './routes.ts';

it('從第二章隨機玩到結局 750 次（2／4）：文字都換好了，每次都走得到結局', () => randomEnds('J2', 750, 20261226), 120000);
