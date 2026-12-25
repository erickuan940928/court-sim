// 隨機玩共 3,000 次，拆成兩個檔案平行跑
import { it } from 'vitest';
import { citizen, few, randomPlays, three } from './routes.ts';

it('第三章隨機玩 1,500 次（1／2）：都走得到 END，每次都看得到選項', () => randomPlays('J3', 1500, [three(), few(), citizen()], 20261225), 60000);
