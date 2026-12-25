// 國民法官路線第六章隨機玩：接著前一章的各種結果、直接從章節選單進來，各 2,000 次，拆成四個檔案平行跑
import { it } from 'vitest';
import { endK4, randomChapter } from './routes.ts';

it('第六章隨機玩（接著前一章，1／2）1,000 次：每一格、每個選項都出現過', () => randomChapter('K4', 1000, 20261211, ['J2', 'K1', 'K2', 'K3'], [], endK4), 120000);
