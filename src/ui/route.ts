/** 開發頁的代號。`?dev=cast` 與 `#dev-cast` 相同；claude.ai 的成品頁只會傳遞後者。有錨點時以錨點為準。 */
export function devPage(search: string, hash: string): { page: string; node?: string } | null {
  const name = hash.length > 1 ? /^#dev-(.+)$/.exec(hash)?.[1] : new URLSearchParams(search).get('dev');
  if (!name) return null;
  const node = /^node-(.+)$/.exec(name)?.[1];
  return node ? { page: 'node', node: decodeURIComponent(node) } : { page: name };
}
/** 格代號的點也可以寫成連字號，因為成品頁的錨點只保證英數字與連字號 */
export const sameNode = (id: string, typed: string) => id.replaceAll('.', '-') === typed.replaceAll('.', '-');
