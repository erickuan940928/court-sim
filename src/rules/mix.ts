// 選項的順序（ENGINE G8 第 14 點）。劇本習慣把最妥當的寫在第一個，照著顯示等於說出答案，所以要打亂。
/** seed 每次開始一章時重抽，存在 state.seed；0 就照劇本寫的順序。異議面板不打亂 */
export function mix<T extends { id: string }>(list: T[], seed: number, node: string): T[] {
  if (!seed) return list;
  const rank = (id: string) => {
    let x = seed >>> 0;
    for (const c of node + id) x = Math.imul(x ^ c.codePointAt(0)!, 16777619) >>> 0;
    x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
    return (x ^ (x >>> 13)) >>> 0;
  };
  return [...list].sort((a, b) => rank(a.id) - rank(b.id));
}
