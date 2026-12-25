// 評議、量刑、上級審的測試（ENGINE G4、G5，CASE C11）。隨 verdict.ts 一起提供，已全部跑過；不要為了讓測試過而改數字。
import { describe, expect, it } from 'vitest';
import { appeal, board, convict, crimeOf, deathNo, deathOk, epilogue, guiltOf, mainText, nine, penOf, range, run, views, within, type Ballot, type Crime, type Facts, type Pen } from '../src/rules/verdict';
import type { Effect } from '../src/engine/types';

const J = <T,>(n: number, of: T): Ballot<T>[] => Array.from({ length: n }, () => ({ judge: true, of }));    // 法官
const C = <T,>(n: number, of: T): Ballot<T>[] => Array.from({ length: n }, () => ({ judge: false, of }));   // 國民法官
const EV = Array.from({ length: 13 }, (_, i) => 'E' + (i + 1));

/** 審理全部妥適的狀態；off＝沒有調查過的證據 */
function facts(off: string[] = [], more: Partial<Facts> & { j2?: object; j3?: object; j4?: object; j5?: object } = {}): Facts {
  const { j2, j3, j4, j5, ...rest } = more, no = new Set([...off, 'E5', 'E7']);
  return { route: 'ordinary', truth: 'A', ev: Object.fromEntries(EV.map(e => [e, { admitted: !no.has(e), investigated: !no.has(e) }])), notice: { lesser: true }, errors: [], choices: [], score: { guilt: 0 },
    f: { j2: { gao: true, fang: true, ...j2 }, j3: { o2: 'overrule', o4: 'overrule', next: '0520', ...j3 }, j4: { sentence: '2027-06-04', ...j4 }, j5: { shift: 0, my: {}, ...j5 } }, ...rest };
}
function put(s: Facts, effects: Effect[]) {
  for (const e of effects) { const path = e.set![0].split('.'), last = path.pop()!; let at = s as any; for (const k of path) at = at[k] ??= {}; at[last] = e.set![1]; }
  return s;
}
/** 判決已經作成的狀態 */
const judged = (crimes: Crime, pen: Pen | undefined, total: Pen | undefined, codes: string[] = [], off: string[] = [], more: Parameters<typeof facts>[1] = {}) =>
  facts(off, { verdict: { luo: crimes, he: crimes }, sentence: crimes === 'none' ? {} : { luo: pen, he: pen, total }, errors: codes.map(c => ({ code: 'ERR_' + c, node: 'x' })), ...more });

describe('有罪門檻', () => {
  it.each([[C(6, 1), false], [[...C(5, 1), ...J(1, 1)], true], [[...C(2, 1), ...J(3, 1)], false]])('九人 %#', (yes, ok) => expect(convict(yes, 9)).toBe(ok));
  it('三人過半數', () => { expect(convict(J(1, 1), 3)).toBe(false); expect(convict(J(2, 1), 3)).toBe(true); });
});
describe('罪名', () => {
  it('九人：殺人五票、傷害致死一票、無罪三票，結果是傷害致死', () => expect(crimeOf([...C(4, 'murder' as Crime), ...J(1, 'murder' as Crime), ...J(1, 'injury' as Crime), ...C(2, 'none' as Crime), ...J(1, 'none' as Crime)])).toBe('injury'));
  it('三人各一票，結果是傷害致死', () => expect(crimeOf([...J(1, 'murder' as Crime), ...J(1, 'injury' as Crime), ...J(1, 'none' as Crime)])).toBe('injury'));
  it('三人：殺人一票、無罪兩票，結果是無罪', () => expect(crimeOf([...J(1, 'murder' as Crime), ...J(2, 'none' as Crime)])).toBe('none'));
});
describe('科刑', () => {
  const v = (...x: Ballot<Pen>[][]) => x.flat();
  it('九人：累加到含雙方的過半數', () => {
    expect(penOf(v(C(2, 'life'), J(1, 'life'), C(1, 15), J(1, 15), C(1, 13), J(1, 13), C(2, 12)))).toBe(15);
    expect(penOf(v(C(5, 'life'), J(3, 12), C(1, 12)))).toBe(12);
  });
  it('三人各一票', () => expect(penOf(v(J(1, 'life'), J(1, 15), J(1, 12)))).toBe(15));
  it('死刑要法官一致同意；九人還要合計六票', () => {
    expect(deathOk([...J(3, 1), ...C(3, 1)], 9)).toBe(true); expect(deathOk([...J(2, 1), ...C(6, 1)], 9)).toBe(false);
    expect(penOf(v(J(3, 'death')))).toBe('death'); expect(penOf(v(J(2, 'death'), J(1, 'life')))).toBe('life'); expect(penOf(v(J(1, 'death'), J(1, 'life'), J(1, 15)))).toBe('life');
  });
  it('應執行刑的範圍', () => { expect(range(15, 15)).toEqual([15, 30]); expect(range(15, 10)).toEqual([15, 25]); expect(range(7, 7)).toEqual([7, 14]); expect(within([15, 30], 0.87)).toBe(28); expect(within([15, 30], 0.47)).toBe(22); });
});
describe('心證分數（CASE C11 的參考值）', () => {
  it.each([[[], 7, 'murder', 'murder'], [['E10'], 6, 'murder', 'none'], [['E9', 'E10'], 6, 'murder', 'none'], [['E4'], 4, 'none', 'none'], [['E4', 'E10'], 3, 'none', 'none'], [['E12'], 8, 'murder', 'murder']] as const)('少了 %s', (off, n, ye, zhuang) => {
    const s = facts([...off]); expect(guiltOf(s)).toBe(n); s.score.guilt = n; expect(views(s, 'luo').slice(0, 2)).toEqual([ye, zhuang]);
  });
  it('疑點沒有問出來，分數變高', () => expect(guiltOf(facts([], { j3: { o2: 'sustain', o4: 'sustain' } }))).toBe(9));
  it('審判長的話會改變看法', () => {
    const say = (off: string[], point: string, j2 = {}) => { const s = facts(off, { j2 }); put(s, run.score(s)); s.f.j5.point = point; put(s, run.point(s)); return [s.f.j5.turn, s.f.j5.ye, s.f.j5.zhuang]; };
    expect(say([], 'doubt')).toEqual(['zhuang', 'guilty', 'not']); expect(say(['E10'], 'weigh')).toEqual(['zhuang', 'guilty', 'guilty']); expect(say(['E4'], 'weigh')).toEqual(['ye', 'guilty', 'not']);
    expect(say([], 'none')).toEqual(['none', 'guilty', 'guilty']); expect(say(['E12'], 'doubt', { gao: false })).toEqual(['empty', 'guilty', 'guilty']);
  });
  it('死刑的條件缺一不可', () => {
    const no = (off: string[], reasons = 'full', guilt = 7) => deathNo({ ...facts(off, { j5: { reasons } }), score: { guilt } });
    expect(no([])).toBe(''); expect(no([], 'short')).toBe('talk'); expect(no(['E10'])).toBe('thin'); expect(no(['E13'])).toBe('mind'); expect(no([], 'full', 6)).toBe('doubt');
  });
});
describe('主文和表決板', () => {
  it('主文', () => {
    expect(mainText(judged('none', undefined, undefined))).toEqual(['沈柏舟無罪。']);
    expect(mainText(judged('murder', 15, 24, [], [], { j5: { rights: 'some' } }))).toEqual(['沈柏舟犯殺人罪，共二罪，各處有期徒刑十五年，褫奪公權八年。', '應執行有期徒刑二十四年，褫奪公權八年。']);
    const s = judged('murder', 'life', 'life', [], [], { j5: { rights: 'whole' } }); s.verdict!.he = 'none'; delete s.sentence!.he;
    expect(mainText(s)).toEqual(['沈柏舟犯殺人罪，處無期徒刑，褫奪公權終身。', '被訴殺害何素雲的部分，無罪。']);
  });
  it('三種意見各一票：累計到第二票', () => {
    const s = facts([], { score: { guilt: 6 }, verdict: { luo: 'injury', he: 'none' }, j5: { my: { luo: 'injury' } } });
    expect(board(s, 'luo').rows).toEqual([{ name: '葉沛琪', text: '殺人', sum: '1 票' }, { name: '你', text: '傷害致死', sum: '2 票', hit: true }, { name: '莊惟中', text: '無罪' }]);
  });
  it('算到第二票就停；後面意見相同的人不算票，只標出來', () => {
    const s = facts([], { score: { guilt: 4 }, verdict: { luo: 'none', he: 'none' }, j5: { my: { luo: 'murder' } } });
    expect(board(s, 'luo').rows.map(r => [r.name, r.text, r.sum, r.hit, r.also])).toEqual([['你', '殺人', '1 票', undefined, undefined], ['葉沛琪', '無罪', '2 票', true, undefined], ['莊惟中', '無罪', undefined, undefined, true]]);
  });
});
describe('上級審（ENGINE G5）', () => {
  const g = (s: Facts) => { const a = appeal(s); return [a.how, a.ground, a.crimes.luo, a.total]; };
  const M = (codes: string[], off: string[] = [], more = {}) => g(judged('murder', 15, 24, codes, off, more)), N = (codes: string[], more = {}) => g(judged('none', undefined, undefined, codes, ['E4'], more));
  it('有罪', () => {
    expect(M([])).toEqual(['dismiss', 'clean', 'murder', 24]);
    expect(M(['INADMISSIBLE_BASIS', 'NO_COUNSEL'])).toEqual(['quash', 'basis', 'murder', 24]);
    expect(M(['CONFESSION'])).toEqual(['quash', 'taint', 'murder', 24]);
    expect(M(['CONFESSION'], ['E4'])).toEqual(['quash', 'taint', 'none', null]);              // 外套已經權衡排除，改判無罪
    expect(M(['CONFESSION', 'BALANCING'], ['E4'])).toEqual(['quash', 'taint', 'murder', 24]);  // 沒有權衡就排除，二審權衡後可以用
    expect(M(['SILENCE_INFERENCE'])[1]).toBe('silence'); expect(M(['CHARGE_NO_NOTICE'])[1]).toBe('charge'); expect(M(['NO_FINAL_STATEMENT'])[1]).toBe('final');
    expect(M(['NO_RENEWAL'])[1]).toBe('renewal'); expect(M(['NOT_INVESTIGATED'])[1]).toBe('evidence'); expect(M(['REASON_CONTRADICTION'])[1]).toBe('reason');
    expect(M(['BALANCING'], ['E4'])).toEqual(['dismiss', 'clean', 'murder', 24]); expect(M([], ['E4'])).toEqual(['quash', 'thin', 'none', null]);
    expect(M(['DELIB_ORDER', 'CLOCK', 'PREJUDGE'])[0]).toBe('dismiss');
  });
  it('無罪', () => {
    expect(N([])).toEqual(['dismiss', 'clean', 'none', null]); expect(N(['CONFESSION'])[0]).toBe('dismiss');
    expect(N(['BALANCING'])).toEqual(['quash', 'balancing', 'murder', 24]); expect(N(['NO_COUNSEL'])).toEqual(['quash', 'counsel', 'none', null]);
  });
  it('再開辯論補正過的不算', () => expect(M(['NO_FINAL_STATEMENT'], [], { j5: { cured: ['x'] } })[0]).toBe('dismiss'));
  it('死刑', () => {
    const D = (...codes: string[]) => { const a = appeal(judged('murder', 'death', 'death', codes)); return [a.how, a.ground, a.total, a.death]; };
    expect(D()).toEqual(['dismiss', 'clean', 'death', true]); expect(D('DEATH_GRAVITY')).toEqual(['quash', 'death', 'life', true]); expect(D('DEATH_INTENT')).toEqual(['quash', 'death', 'life', true]);
  });
  it('結局頁的審級', () => {
    const E = (s: Facts) => { s.f.j5.day = '2027-06-04'; const x = epilogue(s); return [x.courts.length, x.notes.length, x.law[0]]; };
    expect(E(judged('murder', 15, 24))).toEqual([2, 1, '刑訴§377']); expect(E(judged('murder', 15, 24, ['NO_COUNSEL']))).toEqual([2, 2, '刑訴§377']);
    expect(E(judged('none', undefined, undefined))).toEqual([2, 1, '速審法§9Ⅰ']); expect(E(judged('murder', 'death', 'death'))).toEqual([3, 1, undefined]);
  });
  it('國民法官路線：該發回的發回', () => {
    const R = { route: 'citizen' };
    expect(M(['CITIZEN_SHORTAGE'], [], R).slice(0, 2)).toEqual(['remand', 'court']); expect(M(['NO_COUNSEL'], [], R)[0]).toBe('remand'); expect(N(['BALANCING'], R).slice(0, 2)).toEqual(['remand', 'balancing']);
    expect(M(['SELECTION'], [], R)[1]).toBe('selection'); expect(M(['PREJUDICE'], [], R)[1]).toBe('sway'); expect(M([], ['E4'], R)[0]).toBe('dismiss');
  });
});

describe('九個人的評議（P9，CASE C10、C11、C16）', () => {
  /** 國民法官路線，兩個罪名都投同一種；off＝沒有調查過的證據 */
  const nineFacts = (off: string[] = [], crime: Crime = 'murder', more: Parameters<typeof facts>[1] & { k3?: object } = {}) => {
    const s = facts(off, { ...more, route: 'citizen' }); s.f.k3 = { five: 'reserve', third: 'stay', ...more.k3 }; s.score.guilt = guiltOf(s);
    s.f.j5.my.luo = crime; put(s, run['crime.luo'](s)); s.f.j5.my.he = crime; put(s, run['crime.he'](s)); return s;
  };
  const pen = (s: Facts, p: Pen) => { s.f.j5.my.penLuo = p; put(s, run['pen.luo'](s)); s.f.j5.my.penHe = p; put(s, run['pen.he'](s)); return s.sentence!.luo; };
  it('7 分：有罪已經過門檻，玩家投什麼都一樣', () => { for (const c of ['murder', 'injury', 'none'] as Crime[]) expect(nineFacts([], c).verdict).toEqual({ luo: 'murder', he: 'murder' }); });
  it('6 分：由玩家決定', () => { for (const c of ['murder', 'injury', 'none'] as Crime[]) expect(nineFacts(['E10'], c).verdict!.luo).toBe(c); });
  it('外套排除：玩家投有罪，還是無罪', () => expect(nineFacts(['E4']).verdict!.luo).toBe('none'));
  it('審判長先說結論，1 號和 6 號的門檻減 1', () => {
    const count = (errors: Facts['errors']) => nine(nineFacts(['E4', 'E10'], 'none', { errors }), 'luo').filter(v => v.of === 'murder').map(v => v.name);
    expect(count([])).toEqual([]); expect(count([{ code: 'ERR_DELIB_PRESSURE', node: 'K5.open.020' }])).toEqual(['1 號', '6 號']);
  });
  it('殺人罪的刑度', () => { expect(pen(nineFacts(), 'life')).toBe('life'); for (const y of [10, 12, 15]) expect(pen(nineFacts(), y)).toBe(15); });
  it('應執行刑落在 24～28 年', () => {
    for (let y = 15; y <= 30; y++) { const s = nineFacts(); pen(s, 15); s.f.j5.my.total = y; put(s, run.total(s)); expect(s.sentence!.total).toBeGreaterThanOrEqual(24); expect(s.sentence!.total).toBeLessThanOrEqual(28); }
  });
  it('死刑剛好六票；說明不完整就沒有通過', () => {
    const go = (reasons: string, off: string[] = []) => { const s = nineFacts(off); s.f.j5.reasons = reasons; put(s, run.death(s)); return pen(s, 'death'); };
    expect(go('full')).toBe('death'); expect(go('short')).toBe('life'); expect(go('full', ['E10'])).toBe('life'); expect(go('full', ['E13'])).toBe('life');
  });
  it('表決板：意見相同的合成一列，票數加起來是九票', () => {
    expect(board(nineFacts(), 'luo').rows).toEqual([{ name: '殺人', text: '1～6 號、葉沛琪、莊惟中、你', sum: '9 票', hit: true }]);
    const s = nineFacts(); pen(s, 14); const rows = board(s, 'penLuo').rows;
    expect(rows.filter(r => r.hit).map(r => r.name)).toEqual(['十五年']); expect(rows.at(-1)!.sum).toBe('9 票'); expect(rows.length).toBeLessThanOrEqual(5);
  });
  it('備位的人補上來，換成他的意見', () => {
    const three = (third: string) => { const s = nineFacts([], 'murder', { k3: { third } }); pen(s, 15); return nine(s, 'penLuo')[2].of; }; expect(three('stay')).toBe(12); expect(three('out')).toBe(13);
  });
  it('選任的錯誤已經補救，就不影響上訴', () => {
    const s = judged('murder', 15, 24, ['SELECTION'], [], { route: 'citizen' }); expect(appeal(s).how).toBe('remand'); s.f.k1 = { used: 'some' }; expect(appeal(s).how).toBe('dismiss');
  });
});
