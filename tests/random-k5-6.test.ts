// 國民法官路線從第二章隨機玩到結局共 3,000 次，拆成六個檔案平行跑
import { it } from 'vitest';
import { randomEnds } from './routes.ts';

it('從第二章隨機玩國民法官路線到結局 500 次（6／6）：文字都換好了，表決板都是九票，每次都走得到結局', () => randomEnds('J2', 500, 20261226, new Set(), [], 'K5'), 120000);
