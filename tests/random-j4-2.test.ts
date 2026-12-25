// 隨機玩共 3,000 次，拆成兩個檔案平行跑
import { it } from 'vitest';
import { endOf, few, NO_DOUBT, play, randomPlays, three } from './routes.ts';

it('第四章隨機玩 1,500 次（2／2）：都走得到 END，每次都看得到選項', () => randomPlays('J4', 1500, [endOf(play('J3', {}, three())), endOf(play('J3', NO_DOUBT, three())), endOf(play('J3', {}, few()))], 20261226), 60000);
