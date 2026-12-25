// 選任章隨機玩：從第二章決定由國民法官審理的狀態接著玩、直接從章節選單進來，各 2,000 次，拆成兩個檔案平行跑
import { it } from 'vitest';
import { randomChapter } from './routes.ts';

it('選任章隨機玩（接著第二章）2,000 次：每一格、每個選項都出現過', () => randomChapter('K1', 2000, 20260607, 'citizen'), 120000);
