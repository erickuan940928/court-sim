// 國民法官路線第四章隨機玩：接著前一章的各種結果、直接從章節選單進來，各 2,000 次，拆成四個檔案平行跑
import { it } from 'vitest';
import { randomChapter } from './routes.ts';

it('第四章隨機玩（接著前一章，1／2）1,000 次：每一格、每個選項都出現過', () => randomChapter('K2', 1000, 20261201, ['J2', 'K1']), 120000);
