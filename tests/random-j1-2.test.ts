// 從第一章隨機玩到結局共 1,000 次，每一格都檢查物件（ENGINE G7，P7b），拆成兩個檔案平行跑
import { it } from 'vitest';
import { randomEnds } from './routes.ts';

it('從第一章隨機玩到結局 500 次（2／2）：東西都有人拿、有地方放', () => randomEnds('J1', 500, 20261222), 120000);
