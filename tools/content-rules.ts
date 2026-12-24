// 內容檢查的規則（純函式，由 tests/ 測試）。P3 會再加上節點可到達、條號允許清單等檢查。

export const NODE_MAX = 60;    // 對白每格
export const CHOICE_MAX = 40;  // 玩家選項

/** 雙位元組編碼的字集。big5 只取標準區，排除香港增補字集裡的簡體字。 */
function charset(label: string, lead: [number, number][], keep: (code: number) => boolean) {
  const d = new TextDecoder(label), out = new Set<string>();
  for (const [a, b] of lead) for (let hi = a; hi <= b; hi++) for (let lo = 0x40; lo <= 0xfe; lo++) {
    if (!keep((hi << 8) | lo)) continue;
    const c = d.decode(new Uint8Array([hi, lo]));
    if (/^\p{Script=Han}$/u.test(c)) out.add(c);
  }
  return out;
}
const gb2312 = charset('gbk', [[0xb0, 0xf7]], (c) => (c & 0xff) >= 0xa1);
const big5 = charset('big5', [[0xa4, 0xc6], [0xc9, 0xf9]], (c) => c <= 0xc67e || (c >= 0xc940 && c <= 0xf9d5));

/** 兩種字集都有、但在台灣文字裡幾乎只會是簡體的字。后、里、干、台、只、面等有正當用法的字不列。 */
const ALSO_SIMPLIFIED = '体万与无礼号机价听党虫胜腊蜡怜担拥据泻灯炉虾蚕蝇触适毕';

export function simplifiedChars(text: string): string[] {
  return [...new Set(text)].filter((c) =>
    (gb2312.has(c) && !big5.has(c)) || ALSO_SIMPLIFIED.includes(c));
}

const BANNED: [RegExp, string][] = [
  ...['公安', '逮捕證', '刑拘', '取保候審', '人民法院', '公訴人', '陪審團', '陪審員', '法官閣下', '庭長大人', '視頻', '信息', '質量']
    .map((w): [RegExp, string] => [new RegExp(w, 'u'), w]),
  // 「反對」只禁止拿來當異議用語；「檢察官反對停止羈押」這種敘述可以
  [/(^|[「『，。！？\s])反對([！!，。、」』]|$)/u, '反對（應說「異議」）'],
];

export function bannedWords(text: string): string[] {
  return BANNED.filter(([re]) => re.test(text)).map(([, name]) => name);
}

export const textLength = (text: string) => [...text.replace(/\s/g, '')].length;

export interface Problem { where: string; what: string }

export function checkText(where: string, text: string): Problem[] {
  const out: Problem[] = [], simp = simplifiedChars(text);
  if (simp.length) out.push({ where, what: `簡體字：${simp.join('')}` });
  for (const w of bannedWords(text)) out.push({ where, what: `禁用詞：${w}` });
  return out;
}

/** 走訪劇本資料，檢查節點與選項的字數（格式見 ENGINE G2） */
export function checkLengths(where: string, data: unknown): Problem[] {
  const out: Problem[] = [], seen = new Set<object>();
  const check = (v: unknown, max: number, label: string) => {
    if (typeof v !== 'string') return;
    const n = textLength(v);
    if (n > max) out.push({ where: `${where} ${label}`, what: `${n} 字，超過 ${max} 字` });
  };
  const walk = (v: unknown) => {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    const o = v as Record<string, unknown>;
    if ('scene' in o) check(o.text, NODE_MAX, String(o.id));
    if ('verdict' in o && 'why' in o) check(o.text, CHOICE_MAX, `選項 ${String(o.id)}`);
    Object.values(o).forEach(walk);
  };
  walk(data);
  return out;
}
