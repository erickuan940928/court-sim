/** 開發頁的代號。`?dev=cast` 與 `#dev-cast` 相同；claude.ai 的成品頁只會傳遞後者。 */
export function devPage(search: string, hash: string): string | null {
  return new URLSearchParams(search).get('dev') ?? /^#dev-([a-z]+)$/.exec(hash)?.[1] ?? null;
}
