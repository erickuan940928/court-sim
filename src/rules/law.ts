// 條號的寫法、全名與查詢（ENGINE G2）。原文在 law-text.json，等第一次打開法條面板才載入。
export interface LawText {
  laws: Record<string, { name: string; date: string; url: string; art: Record<string, string[][]> }>;
  notes: Record<string, { name: string; text: string }>;
}
export interface Citation { law: string; art: string; para?: number; item?: number }

/** 法規簡稱與全名，由測試確認和 law-text.json 相同 */
export const LAW_NAMES: Record<string, string> = {
  憲法: '中華民國憲法', 刑訴: '刑事訴訟法', 國法: '國民法官法', 國法細則: '國民法官法施行細則', 法組: '法院組織法', 刑法: '中華民國刑法',
  速審法: '刑事妥速審判法', 羈押法: '羈押法', 席位規則: '法庭席位布置規則', 服制規則: '法官、檢察官、公設辯護人、律師及書記官服制規則',
  旁聽規則: '法庭旁聽規則', 選任辦法: '國民法官選任辦法', 宣誓辦法: '國民法官及備位國民法官宣誓辦法', 執行死刑規則: '執行死刑規則',
  公開播送實施辦法: '法庭錄音錄影公開播送實施辦法', 費用支給辦法: '國民法官費用支給辦法', 偵查不公開作業辦法: '偵查不公開作業辦法', 施行法: '刑事訴訟法施行法', 律師法: '律師法', 洗防: '洗錢防制法',
};
export const NOTE_NAMES: Record<string, string> = { 法槌使用要點一: '法槌使用要點第一點', 憲判8: '憲法法庭 113 年憲判字第 8 號判決' };

const PARAS = 'ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫ';
const ITEMS = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
const FORMAT = new RegExp(`^([^§]+)§(\\d+(?:-\\d+)?)([${PARAS}])?([${ITEMS}])?$`, 'u');

export function parseLaw(ref: string): Citation | null {
  const m = FORMAT.exec(ref);
  if (!m) return null;
  const c: Citation = { law: m[1]!, art: m[2]! };
  if (m[3]) c.para = PARAS.indexOf(m[3]) + 1;
  if (m[4]) c.item = ITEMS.indexOf(m[4]) + 1;
  return c;
}

export function articleName(law: string, art: string): string {
  const [n, sub] = art.split('-');
  return `${LAW_NAMES[law] ?? law}第 ${n} 條${sub ? `之 ${sub}` : ''}`;
}
/** 畫面上的全名，例：刑事訴訟法第 166 條之 2 第 2 項 */
export function lawName(ref: string): string {
  const c = parseLaw(ref);
  if (!c) return NOTE_NAMES[ref] ?? ref;
  return `${articleName(c.law, c.art)}${c.para ? ` 第 ${c.para} 項` : ''}${c.item ? ` 第 ${c.item} 款` : ''}`.replace('條 第', '條第').replace('項 第', '項第');
}

/** 查不到就回傳原因 */
export function lawProblem(ref: string, text: LawText): string | null {
  if (text.notes[ref]) return null;
  const c = parseLaw(ref);
  if (!c) return `條號格式不對：${ref}`;
  const article = text.laws[c.law]?.art[c.art];
  if (!article) return `查不到這一條：${ref}`;
  const para = article[(c.para ?? 1) - 1];
  if (!para) return `這一條沒有第 ${c.para} 項：${ref}`;
  if (c.item && !para[c.item]) return `沒有第 ${c.item} 款：${ref}`;
  return null;
}

let loading: Promise<LawText> | undefined;
/** 失敗時下次可以再試 */
export function loadLawText(): Promise<LawText> {
  loading ??= import('./law-text.json').then((m) => m.default as unknown as LawText);
  loading.catch(() => { loading = undefined; });
  return loading;
}
