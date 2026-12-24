/** 開發頁的代號。`?dev=cast` 與 `#dev-cast` 相同；claude.ai 的成品頁只會傳遞後者。有錨點時以錨點為準。 */
export function devPage(search: string, hash: string): string | null {
  if (hash.length > 1) return /^#dev-([a-z]+)$/.exec(hash)?.[1] ?? null;
  return new URLSearchParams(search).get('dev');
}
