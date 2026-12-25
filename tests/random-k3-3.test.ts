// 國民法官路線第五章隨機玩：接著前一章的各種結果、直接從章節選單進來，各 2,000 次，拆成四個檔案平行跑
import { expect, it } from 'vitest';
import { randomChapter } from './routes.ts';

it('第五章隨機玩（直接進來，1／2）1,000 次：除了要前面選過才有的格，每一格、每個選項都出現過', () => randomChapter('K3', 1000, 20261207, [], ['K3.cai.330', 'K3.cai.340', 'K3.noon.015', 'K3.web.030', 'K3.fin.130'], (s) => expect(s.f.k3).toMatchObject({ five: expect.any(String), third: expect.any(String) })), 120000);
