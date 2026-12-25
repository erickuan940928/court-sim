// 國民法官路線第六章隨機玩：接著前一章的各種結果、直接從章節選單進來，各 2,000 次，拆成四個檔案平行跑
import { it } from 'vitest';
import { endK4, randomChapter } from './routes.ts';

it('第六章隨機玩（直接進來，2／2）1,000 次：除了要前面選過才有的格，每一格、每個選項都出現過', () => randomChapter('K4', 1000, 20261214, [], ['K4.open.020', 'K4.fang.900', 'K4.fang.905', 'K4.qiu.900', 'K4.night.010', 'K4.argue.001', 'K4.argue.030', 'K4.argue.055', 'K4.argue.065', 'K4.end.010'], endK4), 120000);
