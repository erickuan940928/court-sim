// 每局的變化（P16a，CASE C42）。開始新的一局時抽兩張，存在 f.deck；和真相無關，玩到才知道，結局頁才列出來。
//   cai  蔡萬壽到庭後，說日期有點搞混        f.card.cai  'clear' 說清楚了 | 'blur' 還是不確定（證據分數 −1）
//   ruan 阮氏秋住院不能到庭，改用視訊        整段證詞和原本一樣，只是人在螢幕裡
//   gao  高啟仁拒絕回答那天晚上的事          f.card.gao  'silent'（他改口的疑點問不出來，證據分數 +1）
// 沒有抽到的時候，走法和以前完全一樣。劇本不能說出「這一局抽到什麼」。
import type { CamId, Choice, Cond, Effect, Node, StageCue, Verdict } from '../engine/types';

export type CardId = 'cai' | 'ruan' | 'gao' | 'coat' | 'book' | 'lane';
export const CARDS: Record<CardId, string> = {
  cai: '蔡萬壽在法庭上說，日期有點搞混了。別局的他很肯定。',
  ruan: '阮氏秋住院，用視訊作證。別局的他會走進法庭。',
  gao: '高啟仁拒絕回答那天晚上的事。別局的他會說，自己去後巷買菸。',
  coat: '外套重新送驗，檢體太少，沒有結論。別局只有一份「相符」的報告。',
  book: '帳冊的原本找到了，比影本多一行字。別局只看得到影本。',
  lane: '後巷住戶許春滿走進法庭作證。別局的他沒有出面。',
};
/** 抽到了。抽到的那一張這一局用不上，就改用備用的：外套不能當證據，或法官線第二章沒有傳高啟仁 */
const COAT: Cond = { eq: ['ev.E4.admitted', true] }, AWAY: Cond = { eq: ['f.j2.gao', false] };
export const drawn = (id: CardId): Cond => {
  const lost: Cond = { any: [{ all: [{ flag: 'f.deck.coat' }, { not: COAT }] }, { all: [{ flag: 'f.deck.gao' }, AWAY] }] };
  const mine: Cond = { any: [{ flag: 'f.deck.' + id }, { all: [{ eq: ['f.deck.spare', id] }, lost] }] };
  return id === 'coat' ? { all: [mine, COAT] } : mine;
};
/** 前面發生過某張變化，後面換一句話：原來的那一格不出現，改走 …x 那一格（P16b） */
export function vary(source: Node[], list: [id: string, cond: Cond, text: string, more?: Partial<Node>][]): Node[] {
  const out = source.map((n) => ({ ...n }));
  for (const [id, cond, text, more] of list) {
    const n = out.find((x) => x.id === id); if (!n) throw new Error(`沒有這一格：${id}`);
    const { set, ...rest } = n, swap: Node = { ...rest, ...more, id: id + 'x', text, ...(set && !more?.set && { set }), if: n.if ? { all: [n.if, cond] } : cond };
    // 沒走到的那一格會照自己的 next 往下走，所以 next 要留原來的；改走別處只寫在 branch（P16c 修正）
    if (n.next && swap.next && swap.next !== n.next) { swap.branch = [{ if: cond, to: swap.next }]; swap.next = n.next; }
    n.if = n.if ? { all: [n.if, { not: cond }] } : { not: cond }; n.next = swap.id; out.splice(out.indexOf(n) + 1, 0, swap);
  }
  return out;
}
export const happened = { blur: { eq: ['f.card.cai', 'blur'] }, open: { eq: ['f.card.coat', 'open'] }, row: { any: [{ eq: ['f.card.book', 'even'] }, { eq: ['f.card.book', 'less'] }] }, heard: { eq: ['f.card.lane', 'heard'] } } satisfies Record<string, Cond>;
export const silent: Cond = { eq: ['f.card.gao', 'silent'] };

const card = (id: 'cai' | 'gao', value: string): Effect => ({ set: ['f.card.' + id, value] });
type Pick = [id: string, text: string, verdict: Verdict, law: string[], why: string, to: string, set?: Effect[]];
const picks = (list: Pick[]): Choice[] => list.map(([id, text, verdict, law, why, next, set]) => ({ id, text, verdict, law, why, ...(set && { set }), next }));

/** 這條線的鏡位。國民法官法庭和一般法庭不一樣 */
export interface Cams { witness: CamId; screen: CamId; prosecutor: CamId; defender: CamId; bench: CamId; helper: CamId }
export const COURT: Cams = { witness: 'witness', screen: 'screen', prosecutor: 'prosecutor', defender: 'defender', bench: 'bench', helper: 'judgeLeft' };
export const CITIZEN: Cams = { witness: 'witness', screen: 'cScreen', prosecutor: 'cProsecutor', defender: 'cDefender', bench: 'chief', helper: 'judgeA' };
export type Line = 'judge' | 'prosecutor' | 'defender' | 'defendant' | 'clerk' | 'juror';

// ── 蔡萬壽改口 ──
function mix(L: string, line: Line, c: Cams, next: string): Node[] {
  const id = (n: string) => `${L}.mix.${n}`, clear = [card('cai', 'clear')], blur = [card('cai', 'blur')];
  const say: Node = { id: id('010'), cam: c.witness, who: 'witness_cai', anim: { witness_cai: 'nervous' }, text: '不過……我最近一直想，那是十六號，還是前一天？我有點搞混了。', next: id('020') };
  const sure = (n: string, to = next): Node => ({ id: id(n), cam: c.witness, who: 'witness_cai', anim: { witness_cai: 'calm' }, text: '喔……對，是十六號。隔天早上警車就來了，我記得。', next: to });
  const unsure = (n: string, to = next): Node => ({ id: id(n), cam: c.witness, who: 'witness_cai', text: '……應該是十六號啦。可是你要我保證，我不敢。', next: to });
  if (line === 'judge') return [say,
    { id: id('020'), cam: c.prosecutor, step: '日期', who: 'prosecutor', law: ['刑訴§166-1Ⅲ③'], text: '審判長，請准許我提示他警詢的筆錄，幫他想起來。', choices: picks([
      ['hint', '可以提示，幫他回想。以他今天在這裡說的話為準。', 'ok', ['刑訴§166-1Ⅲ③', '刑訴§159Ⅰ'], '證人記不清楚時，可以提示資料喚起記憶。拿來當證據的，是他在法庭上說的話。', id('030'), clear],
      ['old', '不用問了，日期就照警詢筆錄寫的。', 'flaw', ['刑訴§159Ⅰ', '刑訴§159-2'], '警詢的陳述原則上不能當證據。和法庭上說的不一樣時，也要符合法律規定的條件才能用。', id('040'), blur],
      ['cut', '他記不清楚就算了，請問下一題。', 'flaw', ['刑訴§166-1Ⅲ③'], '日期很重要。法律准許用提示的方式幫他回想，不必就這樣放棄。', id('050'), blur],
    ]) },
    sure('030'), { id: id('040'), cam: c.defender, who: 'defender', law: ['刑訴§159Ⅰ', '刑訴§159-2'], text: '審判長，警詢筆錄是法庭外的陳述，不能直接拿來代替他今天的證詞。', next: id('050') }, unsure('050')];
  if (line === 'prosecutor') return [say,
    { id: id('020'), cam: c.witness, step: '日期', law: ['刑訴§166-1Ⅲ③'], text: '你沒有想到他會這樣說。法庭裡的人都看著你。', choices: picks([
      ['next', '「隔天早上，你那邊發生了什麼事？」', 'ok', ['刑訴§166-1Ⅲ③', '刑訴§166-1Ⅰ'], '用他一定記得的事，幫他找回日期。答案是他自己想起來的，不是你告訴他的。', id('030'), clear],
      ['push', '「你以前都說十六號，現在是想改口嗎？」', 'flaw', ['刑訴§166-7Ⅱ②'], '他是搞混，不是說謊。你一凶，他更不敢說了。', id('040'), blur],
      ['drop', '「沒關係，日期不重要。」', 'flaw', ['刑訴§161Ⅰ', '刑訴§166-1Ⅲ③'], '證明那天晚上發生什麼事，是你的責任。日期不確定，他看到的就可能是別天的事。', id('050'), blur],
    ]) },
    sure('030'), { id: id('040'), cam: c.bench, who: 'presiding', law: ['刑訴§166-7Ⅱ②'], text: '檢察官，請讓證人慢慢想，不要給他壓力。', next: id('060') },
    { id: id('050'), cam: c.defender, who: 'defender', text: '日期不重要？那他看到的，到底是哪一天的人？', next: id('060') }, unsure('060')];
  if (line === 'defender') return [say,
    { id: id('020'), cam: c.defender, step: '日期', law: ['刑訴§166-2Ⅰ'], text: '檢察官愣了一下。這對你有利，但是他只是老實說。你要問嗎？', choices: picks([
      ['days', '「你平常是怎麼記日子的？」', 'ok', ['刑訴§166-2Ⅰ'], '你問的是他怎麼記得的。他答得出來、答不出來，都讓大家更清楚他的記憶可不可靠。', id('030'), blur],
      ['leave', '不問。讓檢察官自己處理。', 'discretion', ['刑訴§166-2Ⅰ'], '不追問也是一種選擇。不過檢察官有機會把日期補回來。', id('050'), clear],
      ['liar', '「所以你今天說的全部都是假的，對不對？」', 'flaw', ['刑訴§166-7Ⅱ②', '刑訴§166-7Ⅱ⑤'], '他主動說出自己不確定，你卻說他說謊。大家會同情他，不是你。', id('040'), clear],
    ]) },
    { id: id('030'), cam: c.witness, who: 'witness_cai', text: '看店裡的月曆啊。可是那個月我沒有寫。……我不敢保證是哪一天。', next },
    { id: id('040'), cam: c.bench, who: 'presiding', law: ['刑訴§166-7Ⅱ②'], text: '辯護人，請不要這樣說證人。換一個問題。', next: id('050') },
    { id: id('050'), cam: c.prosecutor, who: 'prosecutor', law: ['刑訴§166-1Ⅲ③'], text: '蔡先生，隔天早上，你那邊發生了什麼事？', next: id('060') }, sure('060')];
  if (line === 'defendant') return [say,
    { id: id('020'), cam: c.witness, step: '日期', law: ['刑訴§163Ⅰ'], text: '你的心跳變快了。他剛才說，可能不是那一天。', choices: picks([
      ['note', '寫一張紙條給律師：「他搞混日子了，請你問。」', 'ok', ['刑訴§163Ⅰ', '律師法§31'], '律師知道怎麼問，也知道問到哪裡要停。你發現的事，交給他就好。', id('030'), blur],
      ['sit', '不動。說不定他等一下又想起來了。', 'discretion', ['刑訴§163Ⅰ'], '你可以不說話。只是沒有人問，這句話很快就會過去。', id('050'), clear],
      ['shout', '「你根本就不確定！」', 'flaw', ['刑訴§163Ⅰ', '法組§90'], '你說的可能沒錯。但是大家記得的，會是你對證人大喊。', id('045'), clear],
    ]) },
    { id: id('030'), cam: c.defender, who: 'defender', text: '蔡先生，你平常是怎麼記日子的？', next: id('040') },
    { id: id('040'), cam: c.witness, who: 'witness_cai', text: '看店裡的月曆啊。可是那個月我沒有寫。……我不敢保證是哪一天。', next },
    { id: id('045'), cam: c.bench, who: 'presiding', law: ['法組§90'], text: '被告，請坐下。有話想問，先舉手。', next: id('050') },
    { id: id('050'), cam: c.prosecutor, who: 'prosecutor', law: ['刑訴§166-1Ⅲ③'], text: '蔡先生，隔天早上，你那邊發生了什麼事？', next: id('060') }, sure('060')];
  if (line === 'clerk') return [say,
    { id: id('020'), cam: 'recTop', step: '日期', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '他一邊說，一邊搖頭，好像在跟自己說話。這一段要記嗎？', choices: picks([
      ['both', '照記：「不確定是十六號還是前一天，有點搞混」。', 'ok', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '他不確定，本身就是證詞。以後要判斷他可不可信，這一句很重要。', id('030'), [{ set: ['f.card.t', '證人：不確定是十六號還是前一天，有點搞混'] }]],
      ['skip', '不記。他只是自言自語。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '他在應訊台上說的話，不是自言自語。看筆錄的人會以為他從頭到尾都很肯定。', id('030'), [{ set: ['f.card.t', '（證人停頓）'] }]],
      ['fix', '幫他寫清楚：「證人確定是十月十六日」。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44-1Ⅱ'], '他說的是不確定，你寫成確定。錄音一放，大家就知道這不是他說的。', id('030'), [{ set: ['f.card.t', '證人：確定是十月十六日'] }]],
    ]) },
    { id: id('030'), cam: 'recTop', stage: [{ write: '{f.card.t}' }], text: '檢察官問他隔天早上的事，他想了一下，說應該是十六號。你跟著往下打。', next }];
  return [say,
    { id: id('020'), cam: 'c5View', step: '日期', law: ['國法§73Ⅰ', '國法§73Ⅳ'], text: '檢察官和律師都在翻資料，沒有人馬上接話。你可以問他。', choices: picks([
      ['next', '「隔天早上，你那邊有沒有發生什麼事？」', 'ok', ['國法§73Ⅰ'], '你沒有告訴他答案，只是幫他找一件記得住的事。', id('030'), clear],
      ['lead', '「應該就是十六號吧？」', 'flaw', ['國法§73Ⅳ'], '你把答案說出來了。他點頭，不知道是他想起來了，還是不好意思說不是。', id('040'), blur],
      ['mute', '不問，把「日期不確定」寫下來。', 'discretion', ['國法§73Ⅰ'], '不問也可以。評議的時候，記得這一點還沒有答案。', id('050'), blur],
    ]) },
    sure('030'), { id: id('040'), cam: c.bench, who: 'presiding', law: ['國法§73Ⅳ'], text: '這樣問，等於先告訴他答案。蔡先生，請你說自己記得的就好。', next: id('050') }, unsure('050')];
}

// ── 高啟仁拒絕證言 ──
function refuse(L: string, line: Line, c: Cams, next: string): Node[] {
  const id = (n: string) => `${L}.ref.${n}`, set = [card('gao', 'silent')];
  const say: Node = { id: id('010'), cam: c.witness, stage: [{ screen: null }], set, who: 'witness_gao', anim: { witness_gao: 'nervous' }, law: ['刑訴§181'], text: '……這一題我不回答。講了，會害到我自己。', next: id('020') };
  const law = ['刑訴§181', '刑訴§183Ⅱ'];
  if (line === 'judge') return [say,
    { id: id('020'), cam: c.witness, step: '拒絕證言', law, text: '他說完，就不再開口。大家都在等你。', choices: picks([
      ['allow', '准許他這一題不回答。其他的問題，還是要照實說。', 'ok', law, '怕自己被追訴的證人，可以拒絕那一題。准不准，由審判長裁定，不是整個人都不用問了。', id('050')],
      ['fine', '「你已經具結了，不回答就要罰錢。」', 'flaw', ['刑訴§181', '刑訴§193Ⅰ'], '要罰的是沒有正當理由的人。怕自己受到追訴，就是法律承認的理由。', id('030')],
      ['guess', '「那就記明：證人默認到過現場。」', 'flaw', ['刑訴§181', '刑訴§154Ⅱ'], '不回答不等於承認。拿他的拒絕當成證據，這個權利就沒有意義了。', id('030')],
    ]) },
    { id: id('030'), cam: c.helper, who: 'judge_a', law, text: '審判長，他怕自己被追訴，法律准許他不說。不說，也不等於承認。', next: id('040') },
    { id: id('040'), cam: c.witness, who: 'presiding', law, text: '我更正。這一題，准許你拒絕回答。', next: id('050') },
    { id: id('050'), cam: c.screen, stage: [{ screen: 'calls' }], who: 'defender', text: '那我請大家看紀錄：十點零二分，他的機車在工廠後巷。為什麼在那裡，沒有人告訴我們。', next }];
  if (line === 'prosecutor') return [
    { id: id('005'), cam: c.screen, stage: [{ screen: 'calls' }], who: 'defender', text: '紀錄上寫著，十點零二分，你的機車在工廠後巷。你去做什麼？', next: id('010') }, say,
    { id: id('020'), cam: c.prosecutor, step: '拒絕證言', law: ['刑訴§181', '刑訴§2Ⅰ'], text: '辯護人看著你。你也想知道答案。', choices: picks([
      ['keep', '「檢方尊重他的權利。紀錄就在這裡，請各位看紀錄。」', 'ok', ['刑訴§181', '刑訴§2Ⅰ'], '對被告有利的紀錄，你沒有躲開，也沒有逼證人放棄自己的權利。', id('040')],
      ['none', '「他不說，就代表沒有這回事。」', 'flaw', ['刑訴§181', '刑訴§2Ⅰ'], '他沒有說沒有，他是不回答。把沉默說成對自己有利的意思，大家聽得出來。', id('030')],
      ['push', '「你已經具結了，不能不回答。」', 'flaw', ['刑訴§181', '刑訴§193Ⅰ'], '具結是保證說實話，不是放棄拒絕證言的權利。', id('030')],
    ]) },
    { id: id('030'), cam: c.bench, who: 'presiding', law, text: '證人怕自己被追訴，可以不回答。他不回答，也不能拿來推論任何一邊的主張。', next: id('040') },
    { id: id('040'), cam: c.witness, stage: [{ screen: null }], text: '高啟仁走下應訊台。他經過你旁邊，聞得到菸味。', next }];
  if (line === 'defender') return [
    { id: id('005'), cam: c.screen, stage: [{ screen: 'calls' }], who: 'defender', text: '紀錄上寫著，十點零二分，你的機車在工廠後巷。你去做什麼？', next: id('010') }, say,
    { id: id('020'), cam: c.defender, step: '拒絕證言', law: ['刑訴§181', '刑訴§183Ⅱ'], text: '你請他來，就是為了這一題。', choices: picks([
      ['paper', '「那我不問了。請各位看紀錄：他的機車在那裡。」', 'ok', ['刑訴§181', '刑訴§164Ⅰ'], '人不說，紀錄還在。你讓大家看到的是證據，不是你的猜測。', id('040')],
      ['sly', '「各位看到了。不敢說，就是他做的。」', 'flaw', ['刑訴§181', '刑訴§154Ⅱ'], '你的當事人也行使過緘默權。你今天這樣說別人，明天檢察官就可以這樣說他。', id('030')],
      ['push', '「你都具結了，不可以不回答！」', 'flaw', ['刑訴§181', '刑訴§193Ⅰ'], '具結以後還是可以拒絕會害到自己的問題。你逼他，審判長只會站在他那邊。', id('030')],
    ]) },
    { id: id('030'), cam: c.bench, who: 'presiding', law, text: '這一題他可以不回答。各位，請不要因為他不回答，就推論他做了什麼。', next: id('040') },
    { id: id('040'), cam: c.witness, stage: [{ screen: null }], text: '法庭安靜了一下。有人低頭寫字，你看不到他們寫了什麼。', next }];
  if (line === 'clerk') return [say,
    { id: id('020'), cam: 'recTop', step: '拒絕證言', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '前面那一行是「不記得了」。現在他說不回答。你要怎麼記？', choices: picks([
      ['both', '前面不動，再記：「拒絕回答，怕害到自己」。', 'ok', ['刑訴§41Ⅰ①', '刑訴§183Ⅰ'], '他先說什麼、後來為什麼不說，都留下來了。拒絕的理由，准不准都要看它。', next, [{ set: ['f.c2.gao', 'both'] }, { set: ['f.c2.t.gao', '證人答：這一題拒絕回答，怕害到自己'] }]],
      ['last', '刪掉前面的「不記得」，只記拒絕回答。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§47'], '他先說不記得，看了紀錄才拒絕。這個順序，就這樣不見了。', next, [{ set: ['f.c2.gao', 'last'] }, { set: ['f.c2.t.gao', '證人答：拒絕回答'] }]],
      ['judge', '記：「證人心虛，不敢回答」。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§181'], '「心虛」是你的想法，不是他說的話。拒絕證言也不代表承認。', next, [{ set: ['f.c2.gao', 'judge'] }, { set: ['f.c2.t.gao', '證人心虛，不敢回答'] }]],
    ]) }];
  return [say,
    { id: id('020'), cam: c.bench, who: 'presiding', law: ['刑訴§181', '國法§46'], text: '怕自己被追訴的證人，可以不回答。各位，請不要因為他不回答，就推論他做了什麼。', next: id('030') },
    { id: id('030'), cam: 'nineRight', text: '對面的 6 號把手抱在胸前。2 號搖搖頭。你看不出來他們是不相信誰。', next: id('040') },
    { id: id('040'), cam: 'c5Top', law: ['國法§9Ⅱ'], text: '今天最後一位證人。你想留下哪一句？', choices: (([['turn2', '高啟仁先說不記得，看了紀錄就拒絕回答'], ['bike', '十點零二分，後巷有高啟仁的機車'], ['out2', '他不肯說。沒有人看到他進工廠']]) as [string, string][]).map(([key, text]) => ({ id: key, text, verdict: 'discretion', law: ['國法§9Ⅱ'],
      why: '筆記要寫什麼，由你決定。這三句都是法庭上說過的，評議的時候，你記得的就是你寫下來的。', set: [{ set: ['f.n2.gao', key] }, { set: ['f.n2.t.gao', text] }], next })) }];
}

// ── 阮氏秋改用視訊 ──
function far(L: string, line: Line, c: Cams, first: Node, next: string): Node[] {
  const id = (n: string) => `${L}.vid.${n}`, law = ['刑訴§177Ⅰ', '刑訴§177Ⅱ'];
  const interp: StageCue[] = first.stage?.some((x) => 'enter' in x) ? [{ enter: 'interp_vi', door: 'public', seat: 'specialInterpreter' }] : [];
  const open: Node = { id: id('010'), cam: c.bench, step: first.step!, ...(first.fade && { fade: true }), ...(first.scene && { scene: first.scene }), ...(first.light && { light: first.light }), ...(first.date && { date: first.date }), ...(first.stage && !interp.length && { stage: first.stage.filter((x) => !about(x)) }),
    who: 'presiding', law, text: '證人阮氏秋人在高雄住院，沒有辦法過來。怎麼處理，要先聽雙方的意見。', next: id('020') };
  const on: Node = { id: id('090'), cam: c.screen, stage: [...interp, { screen: 'video' }], law, text: '螢幕亮了。阮氏秋坐在病床上，旁邊是當地法院的人。通譯黎明珠在法庭裡。', next };
  const order: Node = { id: id('080'), cam: c.bench, who: 'presiding', law, text: '改用視訊。人在螢幕裡，雙方一樣可以當面問他。', next: id('090') };
  if (line === 'judge') return [open,
    { id: id('020'), cam: c.prosecutor, who: 'prosecutor', law, text: '他當天就在工廠上班，檢方一定要問。用警詢筆錄代替，也可以。', next: id('030') },
    { id: id('030'), cam: c.defender, who: 'defender', law: ['刑訴§166Ⅱ②', '刑訴§159Ⅰ'], text: '辯方不同意只看筆錄。我們有問題要問他。', choices: picks([
      ['video', '用視訊訊問，雙方都可以詰問。', 'ok', law, '證人不能到場，又有設備可以直接訊問，聽過雙方意見以後可以這樣做。該問的都問得到。', id('090')],
      ['read', '宣讀警詢筆錄就好。', 'flaw', ['刑訴§159Ⅰ', '刑訴§159-3'], '他人在國內，也找得到，只是不能走動。可以問本人的時候，不能用筆錄代替。', id('070')],
      ['drop', '不用調查這位證人了。', 'flaw', ['刑訴§163Ⅰ', '刑訴§177Ⅱ'], '他是最早發現的人，雙方都要問。有別的辦法問到他，就不能這樣放棄。', id('070')],
    ]) },
    { id: id('070'), cam: c.helper, who: 'judge_a', law, text: '審判長，那邊的法院有視訊設備。用螢幕問，雙方都問得到他。', next: id('080') }, order, on];
  if (line === 'prosecutor') return [open,
    { id: id('020'), cam: c.prosecutor, law: ['刑訴§177Ⅱ', '刑訴§159Ⅰ'], text: '他是你聲請的證人。審判長問你的意見。', choices: picks([
      ['video', '「請用視訊訊問，雙方都可以問他。」', 'ok', law, '你要的是讓大家聽到他本人說。辯護人也問過了，這份證詞才站得住。', id('080')],
      ['read', '「宣讀偵查筆錄就好，比較快。」', 'flaw', ['刑訴§159-1Ⅱ', '刑訴§166Ⅱ②'], '就算筆錄可以當證據，辯護人還是有權利問他。現在問得到，就不該跳過。', id('030')],
      ['drop', '「那檢方不傳他了。」', 'flaw', ['刑訴§161Ⅰ', '刑訴§2Ⅰ'], '他聽到的話，對哪一邊都重要，包括後門和高啟仁的事。', id('030')],
    ]) },
    { id: id('030'), cam: c.defender, who: 'defender', law: ['刑訴§166Ⅱ②'], text: '辯方不同意。我們有問題要當面問他。', next: id('080') }, order, on];
  if (line === 'defender') return [open,
    { id: id('020'), cam: c.defender, law: ['刑訴§177Ⅰ', '刑訴§166Ⅱ②'], text: '檢察官說，可以直接宣讀筆錄。審判長問你的意見。', choices: picks([
      ['video', '「請用視訊，並且讓我們看得到他旁邊有誰。」', 'ok', law, '你還是問得到他，也確認沒有人在旁邊教他怎麼說。', id('080')],
      ['agree', '「同意用筆錄。」反正他說的都一樣。', 'flaw', ['刑訴§159-5Ⅰ', '刑訴§166Ⅱ②'], '後門和高啟仁的事，筆錄裡不一定有。你一同意，就沒有機會請他說完整了。', id('030')],
      ['wait', '「請改期，等他能到庭再問。」', 'discretion', ['刑訴§177Ⅰ', '刑訴§293'], '面對面最清楚，這樣請求有道理。法院還要考慮其他人的時間，不一定會准。', id('080')],
    ]) },
    { id: id('030'), cam: 'cDefendant', who: 'defendant', text: '律師……他還知道別的事，不是只有那一句。', next: id('080') }, order, on];
  if (line === 'clerk') return [{ ...open, next: id('020') },
    { id: id('020'), cam: 'recTop', law: ['刑訴§177Ⅱ', '刑訴§44Ⅰ⑦'], text: '雙方都同意用視訊。你在筆錄上要怎麼寫？', choices: picks([
      ['how', '寫明用視訊訊問、他人在哪裡、旁邊有誰。', 'ok', ['刑訴§44Ⅰ⑦', '刑訴§177Ⅱ'], '以後的人要知道，他是在什麼情況下說這些話的。', id('080'), [{ set: ['f.card.v', '證人阮氏秋在高雄的醫院，以視訊訊問'] }]],
      ['same', '和平常一樣，寫「證人到庭」。', 'flaw', ['刑訴§44Ⅰ⑦', '刑訴§47'], '他沒有到庭。筆錄寫得和實際不一樣，別人就會懷疑其他的地方。', id('080'), [{ set: ['f.card.v', '證人阮氏秋到庭'] }]],
    ]) }, { ...order, stage: [{ write: '{f.card.v}' }] }, on];
  return [{ ...open, next: id('080') }, order, on];
}
const about = (x: StageCue): boolean => ['enter', 'exit', 'put', 'remove', 'who'].some((k) => (x as unknown as Record<string, unknown>)[k] === 'witness_ruan');
/** 把整段證詞複製一份，人改到螢幕裡：鏡位換成螢幕，聲音從螢幕出來，其他不變 */
function clone(list: Node[], c: Cams, words: Record<string, string>): Node[] {
  const ids = new Set(list.map((n) => n.id)), re = (id: string) => ids.has(id) ? id.replace('.ruan.', '.rvid.') : id, last = list.at(-1)!;
  const off: Node = { id: re(last.id).replace(/\d+$/, 'end'), stage: [{ screen: null }], next: last.next! };
  let other = false; // 螢幕正在放別的畫面：輪到他說話時，換回視訊（P16b）
  return [...list.map((n, i): Node => {
    const { fade, date, scene, light, anim, stage, ...rest } = n, first = i === 0;
    const cues = (stage ?? []).flatMap((x): StageCue[] => about(x) || (first && ('clear' in x || 'gavel' in x || 'put' in x || 'enter' in x)) ? [] : 'screen' in x && x.screen === null ? [{ screen: 'video' }] : [x]);
    for (const x of cues) if ('screen' in x) other = x.screen !== 'video'; if (other && n.who === 'witness_ruan') { cues.push({ screen: 'video' }); other = false; }
    const mood = anim && Object.fromEntries(Object.entries(anim).filter(([who]) => who !== 'witness_ruan')), text = words[n.id.split('.').slice(1).join('.')] ?? n.text;
    return { ...rest, ...(!first && { ...(fade && { fade }), ...(date && { date }), ...(scene && { scene }), ...(light && { light }) }), id: re(n.id), ...(text !== undefined && { text }),
      ...((n.cam === 'testimony' || n.cam === 'witness') && { cam: c.screen }), ...(n.who === 'witness_ruan' && { voice: true as const }), ...(mood && Object.keys(mood).length && { anim: mood }), ...(cues.length && { stage: cues }),
      ...(n.next && { next: n === last ? off.id : re(n.next) }), ...(n.choices && { choices: n.choices.map((x) => ({ ...x, next: re(x.next) })) }), ...(n.branch && { branch: n.branch.map((x) => ({ ...x, to: re(x.to) })) }) };
  }), off];
}

export interface Plan {
  chapter: string; line: Line; cams: Cams;
  /** 阮氏秋作證的第一格到最後一格；words 是改用視訊時要換的句子 */
  ruan: [string, string, Record<string, string>?];
  /** 蔡萬壽說完這一格，才說搞混了 */
  cai: string;
  /** 問到那天晚上（或他說不記得）之後拒絕回答；join 是接回去的那一格。after 是空的，就只用 alt 換句子 */
  gao: { after: string[]; join: string };
  /** 抽到高啟仁那一張時，後面要換掉的句子 */
  alt?: Record<string, string>;
}
/** 把三張變化接進一章的劇本。沒有抽到就照原來的走 */
export function weave(source: Node[], p: Plan): Node[] {
  const L = p.chapter, at = (id: string) => `${L}.${id}`, out = source.map((n) => ({ ...n })), find = (id: string) => { const n = out.find((x) => x.id === at(id)); if (!n) throw new Error(`沒有這一格：${at(id)}`); return n; };
  /** 在某一格後面加一個岔路 */
  const fork = (id: string, name: string, cond: Cond, to: string) => { const n = find(id), gate: Node = { id: at(name), branch: [{ if: cond, to }, ...(n.branch ?? [])], next: n.next! }; delete n.branch; n.next = gate.id; out.splice(out.indexOf(n) + 1, 0, gate); return gate.next!; };
  const no = drawn('gao'); Object.entries(p.alt ?? {}).forEach(([id, text], i) => { const n = find(id), swap: Node = { ...n, id: n.id + 'x', text, ...(!p.gao.after.length && i === 0 && { set: [card('gao', 'silent')] }), if: n.if ? { all: [n.if, no] } : no }; n.if = n.if ? { all: [n.if, { not: no }] } : { not: no }; swap.next = n.next!; n.next = swap.id; out.splice(out.indexOf(n) + 1, 0, swap); });
  // 蔡萬壽
  { const next = fork(p.cai, 'mix.000', drawn('cai'), at('mix.010')); out.splice(out.findIndex((n) => n.id === at('mix.000')) + 1, 0, ...mix(L, p.line, p.cams, next)); }
  // 高啟仁
  if (p.gao.after.length) { const list = refuse(L, p.line, p.cams, at(p.gao.join)); p.gao.after.forEach((id, i) => fork(id, `ref.00${i}`, drawn('gao'), list[0]!.id)); out.splice(out.findIndex((n) => n.id === at('ref.000')) + 1, 0, ...list); }
  // 阮氏秋
  { const [a, b, words = {}] = p.ruan, i = out.findIndex((n) => n.id === at(a)), j = out.findIndex((n) => n.id === at(b)), list = out.slice(i, j + 1), first = list[0]!, start = first.id, gate = at('vid.000');
    if (i < 0 || j < i) throw new Error(`沒有這一段：${a}～${b}`);
    const copy = clone(list, p.cams, words), to = (id: string) => id === start ? gate : id;
    for (const n of out) { if (n.next) n.next = to(n.next); if (n.choices) n.choices = n.choices.map((x) => ({ ...x, next: to(x.next) })); if (n.branch) n.branch = n.branch.map((x) => ({ ...x, to: to(x.to) })); }
    out.splice(j + 1, 0, ...far(L, p.line, p.cams, first, copy[0]!.id), ...copy);
    out.splice(i, 0, { id: gate, branch: [{ if: drawn('ruan'), to: at('vid.010') }], next: start }); }
  return out;
}
/** 這一局抽到的，結局頁用 */
export const told = (f: Record<string, unknown>): string[] => {
  const deck = (f['deck'] ?? {}) as Record<string, unknown>, card = (f['card'] ?? {}) as Record<string, unknown>;
  const lost = (deck['coat'] && card['coat'] !== 'open') || (deck['gao'] && card['gao'] !== 'silent'), have = (id: CardId) => !!deck[id] || (!!lost && deck['spare'] === id);
  return (Object.keys(CARDS) as CardId[]).filter((id) => id === 'cai' || id === 'ruan' ? have(id) : id === 'gao' ? card['gao'] === 'silent' : !!card[id]).map((id) => CARDS[id]);
};

// ══ 後三張（P16b，CASE C43） ══
//   coat 外套重新鑑定，檢體太少，沒有結論    f.card.coat 'open'（E4 能用才會遇到，E4 的分數少 1）
//   book 帳冊的原本找到了，比影本多一行      f.card.book 'even' | 'less'（只有辯護人說得好、檢察官想藏，證據分數才 −1）
//   lane 後巷住戶許春滿出庭作證              f.card.lane 'heard'（證據分數 −1）
const say3 = (name: 'coat' | 'book' | 'lane', value: string): Effect => ({ set: ['f.card.' + name, value] });

function coat(L: string, line: Line, c: Cams, next: string): Node[] {
  const id = (n: string) => `${L}.lab.${n}`, open = [say3('coat', 'open')], law = ['刑訴§155Ⅰ', '刑訴§288-2'];
  const said = '後來又送驗了一次。新的報告寫：檢體太少，沒有辦法得到結論。';
  const both: Node = { id: id('050'), cam: c.bench, stage: [{ lay: null, at: 'exhibit' }], set: open, who: 'presiding', law, text: '兩份報告都已經調查。第一份說相符，第二份說沒有結論，請雙方表示意見。', next };
  if (line === 'judge') return [
    { id: id('010'), cam: 'exhibit', step: '外套的鑑定', stage: [{ screen: null }, { lay: 'labPaper', at: 'exhibit' }], who: 'prosecutor', law: ['刑訴§165Ⅰ'], text: said, next: id('020') },
    { id: id('020'), cam: c.prosecutor, law, text: '第一份寫「相符」，第二份寫「沒有結論」。你要怎麼處理？', choices: picks([
      ['both', '兩份都調查，請雙方都表示意見。', 'ok', law, '兩份報告說的不一樣，就要一起看，也要讓雙方說話。哪一份比較可信，評議的時候再判斷。', id('050')],
      ['first', '用第一份就好，第二份沒有結論。', 'flaw', law, '沒有結論也是鑑定的結果。它會影響第一份報告的可信程度，不能當作沒有這件事。', id('030')],
      ['toss', '兩份不一樣，外套就不用看了。', 'flaw', ['刑訴§155Ⅰ'], '證據能不能用，和證明力有多強，是兩件事。外套可以用，要做的是判斷它有多少分量。', id('030')],
    ]) },
    { id: id('030'), cam: c.helper, who: 'judge_a', law, text: '審判長，兩份報告都在卷裡。我們應該都拿出來，讓雙方說。', next: id('050') }, both];
  if (line === 'prosecutor') return [
    { id: id('010'), cam: 'exhibit', step: '外套的鑑定', stage: [{ screen: null }, { lay: 'labPaper', at: 'exhibit' }], law: ['刑訴§2Ⅰ', '刑訴§155Ⅰ'], text: '還有第二份報告：重新送驗，檢體太少，沒有結論。你要怎麼說？', choices: picks([
      ['both', '「第二次鑑定沒有得到結論。兩份報告都請各位看。」', 'ok', ['刑訴§2Ⅰ', '刑訴§155Ⅰ'], '對被告有利的，你也說出來了。大家會更相信你說的其他部分。', id('050')],
      ['mute', '只說第一份。第二份反正沒有結論。', 'flaw', ['刑訴§2Ⅰ'], '辯護人也有這份報告。從他嘴裡說出來，大家會問你還藏了什麼。', id('020')],
      ['twist', '「第二份沒有排除他，等於又確認了一次。」', 'flaw', ['刑訴§155Ⅰ'], '沒有結論就是沒有結論，不能說成對自己有利的意思。', id('020')],
    ]) },
    { id: id('020'), cam: c.defender, who: 'defender', law: ['國法§77Ⅰ'], text: '第二份報告寫得很清楚：檢體太少，沒有結論。檢察官剛才沒有說清楚。', next: id('050') },
    both];
  if (line === 'defender') return [
    { id: id('010'), cam: 'exhibit', step: '外套的鑑定', stage: [{ screen: null }, { lay: 'labPaper', at: 'exhibit' }], who: 'prosecutor', law: ['刑訴§2Ⅰ'], text: said, next: id('020') },
    { id: id('020'), cam: c.defender, law: ['國法§77Ⅰ', '律師法§38'], text: '你聲請重新鑑定，等的就是這一份。要怎麼說？', choices: picks([
      ['fair', '「沒有結論，就是不能說相符，也不能說不相符。」', 'ok', ['國法§77Ⅰ', '刑訴§155Ⅰ'], '你沒有說得比報告多。大家會記得，那塊血跡沒有想像中那麼確定。', id('050')],
      ['deny', '「這證明血根本不是羅永峻的。」', 'flaw', ['律師法§38'], '報告沒有這樣寫，你的當事人也說過他去扶人。說過頭，連對的部分都沒有人信。', id('030')],
      ['mute', '不說。讓大家自己看報告。', 'discretion', ['國法§77Ⅰ'], '不說也可以。不過「沒有結論」四個字，不一定每個人都知道是什麼意思。', id('050')],
    ]) },
    { id: id('030'), cam: c.prosecutor, who: 'prosecutor', law: ['國法§46'], text: '報告上寫的是「沒有結論」，不是「不是他的」。請辯護人不要誤導。', next: id('050') }, both];
  return [
    { id: id('010'), cam: 'exhibit', step: '外套的鑑定', stage: [{ screen: null }, { lay: 'labPaper', at: 'exhibit' }], who: 'prosecutor', law: ['刑訴§2Ⅰ'], text: said, next: id('020') },
    { id: id('020'), cam: c.defender, law: ['律師法§38', '刑訴§95Ⅰ②'], text: '律師轉過頭看你。你扶過羅永峻，你知道那是誰的血。', choices: picks([
      ['true', '小聲說：「不要說那不是他的血。我扶過他。」', 'ok', ['律師法§38', '刑訴§95Ⅰ③'], '律師知道事實，才知道話要說到哪裡。他可以說報告沒有結論，不會說成別的意思。', id('030')],
      ['push', '小聲說：「快說那不是他的血！」', 'flaw', ['律師法§38'], '律師不能替你說你們都知道是假的事。你等一下還要在這裡說，你去扶過他。', id('040')],
      ['mute', '搖搖頭，什麼都不說。', 'discretion', ['刑訴§95Ⅰ②'], '你可以不說。律師只能照報告上寫的來說。', id('030')],
    ]) },
    { id: id('030'), cam: c.defender, who: 'defender', law: ['國法§77Ⅰ'], text: '沒有結論，就是不能說相符，也不能說不相符。請各位記得這一點。', next: id('050') },
    { id: id('040'), cam: c.defender, text: '溫若瑾看了你一眼，搖了搖頭。他站起來，只說：「請各位看報告的結論。」', next: id('050') }, both];
}

function book(L: string, line: Line, c: Cams, next: string): Node[] {
  const id = (n: string) => `${L}.led.${n}`, even = [say3('book', 'even')], less = [say3('book', 'less')], law = ['刑訴§164Ⅰ', '刑訴§165Ⅰ'];
  const off: StageCue[] = [{ lay: null, at: 'exhibit' }];
  const show: Node = { id: id('010'), cam: 'exhibit', step: '帳冊的原本', stage: [{ screen: null }, { hold: null, who: 'prosecutor' }, { lay: 'ledger', at: 'exhibit' }], who: 'prosecutor', law: ['刑訴§164Ⅰ'], text: '帳冊的原本，上星期找到了。被告的太太在家裡的衣櫃看到，交給警察。', next: id('020') };
  const row: Node = { id: id('020'), cam: 'exhibit', stage: [{ lay: 'ledgerPage', at: 'exhibit' }], law, text: '翻到第四十三頁，比影本多了一行字：「四十萬，已還。」是羅永峻的筆跡。', next: id('030') };
  if (line === 'judge') return [show, { ...row, choices: picks([
      ['check', '把原本和影本放在一起，請雙方看過再表示意見。', 'ok', [...law, '刑訴§288-1Ⅰ'], '原本和影本不一樣，就要一起看。讓雙方都說話，才知道差別在哪裡。', id('040'), even],
      ['copy', '影本已經調查過，原本不用再看了。', 'flaw', law, '影本少了一行。有原本可以看，就不能只用少了一行的影本。', id('030'), even],
      ['less', '宣布：侵占的金額就是五百八十萬元。', 'flaw', ['刑訴§155Ⅰ', '刑訴§288-1Ⅰ'], '這一行是什麼時候寫的、是不是真的還了，都還沒有人說明。現在下結論太早。', id('030'), even],
    ]) },
    { id: id('030'), cam: c.helper, who: 'judge_a', law, text: '審判長，先把原本和影本放在一起，請雙方看過、說過意見，比較好。', next: id('040') },
    { id: id('040'), cam: c.defender, stage: off, who: 'defender', law: ['刑訴§288-1Ⅰ'], text: '他還過錢，羅先生也寫下來了。兩個人那時候還在談，不是只剩下吵架。', next }];
  if (line === 'prosecutor') return [{ ...show, law: ['刑訴§164Ⅰ', '刑訴§2Ⅰ'], text: '上星期，被告的太太在衣櫃裡找到帳冊的原本。現在，你把它放上證物桌。' }, { ...row, choices: picks([
      ['tell', '「原本比影本多一行。他還過四十萬，金額要更正。」', 'ok', ['刑訴§2Ⅰ', '刑訴§164Ⅰ'], '差的是四十萬，不是全部。你自己先說，這一行就不會變成別人的武器。', id('040'), even],
      ['hide', '不提那一行，照影本的金額說。', 'flaw', ['刑訴§2Ⅰ', '刑訴§164Ⅰ'], '原本就放在大家面前。你不說，辯護人會說，而且會問你為什麼不說。', id('030'), less],
      ['fake', '「這一行一定是被告自己加上去的。」', 'flaw', ['刑訴§2Ⅰ', '刑訴§155Ⅰ'], '沒有鑑定，也沒有人這樣說過。這是猜的，不是證據。', id('030'), less],
    ]) },
    { id: id('030'), cam: c.defender, who: 'defender', law: ['國法§77Ⅰ'], text: '請各位看第四十三頁。「四十萬，已還。」這一行，檢察官剛才為什麼不說清楚？', next: id('040') },
    { id: id('040'), cam: 'nineLeft', stage: off, text: '3 號把兩個數字寫在一起，用尺畫了一條線，算出差了多少。', next }];
  if (line === 'defender') return [show, { ...row, choices: picks([
      ['use', '「他還過錢，羅先生也寫下來了。他們還在談。」', 'ok', ['國法§77Ⅰ', '刑訴§164Ⅰ'], '你說的每一個字，帳冊上都看得到。動機沒有不見，但是沒有那麼強了。', id('040'), less],
      ['all', '「可見六百二十萬全部都已經還清了。」', 'flaw', ['律師法§38', '國法§77Ⅰ'], '帳冊上只寫了四十萬。3 號會算，他馬上就知道你說得太多。', id('030'), even],
      ['mute', '不說。提到錢，對他總是不好。', 'discretion', ['國法§77Ⅰ'], '不提也可以。只是這一行對他有利，大家可能不知道它代表什麼。', id('040'), even],
    ]) },
    { id: id('030'), cam: c.prosecutor, who: 'prosecutor', text: '這裡寫的是四十萬，不是六百二十萬。剩下的五百八十萬，還是沒有交代。', next: id('040') },
    { id: id('040'), cam: 'nineLeft', stage: off, text: '3 號把兩個數字寫在一起，用尺畫了一條線，算出差了多少。', next }];
  return [show, { ...row, next: id('030') },
    { id: id('030'), cam: 'rvTop', stage: off, law: ['國法§9Ⅱ', '國法§10Ⅱ'], text: '六百二十，減四十。你在紙上算了一次。', choices: picks([
      ['note', '把兩個數字都記下來，旁邊畫一個問號。', 'ok', ['國法§9Ⅱ', '國法§10Ⅱ'], '你還不知道這代表什麼，但是你注意到了不一樣的地方。', id('040'), even],
      ['skip', '才差四十萬，不用管。', 'flaw', ['國法§9Ⅱ'], '差多少是一回事，為什麼會差，又是另一回事。羅永峻親手寫的字，不多。', id('040'), even],
    ]) },
    { id: id('040'), cam: c.defender, who: 'defender', law: ['國法§77Ⅰ'], text: '他還過錢，羅先生也寫下來了。兩個人那時候還在談，不是只剩下吵架。', next }];
}

function lane(L: string, line: Line, c: Cams, next: string): Node[] {
  const id = (n: string) => `${L}.alley.${n}`, heard = [say3('lane', 'heard')], law = line === 'judge' && L === 'J3' ? ['刑訴§163Ⅰ', '刑訴§163-2Ⅰ'] : ['國法§64Ⅰ②', '國法§64Ⅱ'];
  const ask: Node = { id: id('010'), cam: c.defender, step: '門外的證人', ...(line !== 'judge' && { stage: [{ screen: null }, { exit: 'witness_gao', door: 'public' }] as StageCue[] }), who: 'defender', law, text: '審判長，後巷的住戶在門外。他昨天才願意出面，我們聲請讓他作證。', next: id('020') };
  const come: Node = { id: id('040'), cam: c.witness, stage: [{ enter: 'neighbor', door: 'public', seat: 'witness' }], set: heard, law: ['刑訴§186Ⅰ', '刑訴§187Ⅰ'], text: '後巷住戶許春滿具結了。他先看了看四周，才把手放下來。', next: id('050') };
  const bike: Node = { id: id('050'), cam: c.witness, who: 'neighbor', text: '那天晚上十點多，我聽到機車停下來。過了沒多久，又發動走了。', next: id('060') };
  const how: Node = { id: id('060'), cam: c.prosecutor, who: 'prosecutor', law: ['刑訴§166Ⅱ②'], text: '你怎麼記得是那一天？有沒有看到是誰？', next: id('070') };
  const day: Node = { id: id('070'), cam: c.witness, who: 'neighbor', text: '隔天整條巷子都是警察，誰會忘記。我沒有出去看，不知道是誰。', next: id('100') };
  const bye: Node = { id: id('100'), cam: c.witness, stage: [{ exit: 'neighbor', door: 'public' }], text: '許春滿向法檯點了點頭，慢慢走出去。', next };
  const ok = (text = '他昨天才出現，辯方也說明了原因。准許。'): Node => ({ id: id('030'), cam: c.bench, who: 'presiding', law, text, next: id('040') });
  if (line === 'judge') return [ask,
    { id: id('020'), cam: c.prosecutor, who: 'prosecutor', law, text: '證人名單早就定好了。檢方認為現在才提出來，太晚了。', choices: picks([
      ['allow', '他昨天才願意出面，准許作證，雙方都可以問。', 'ok', law, '以前沒有辦法聲請的重要證據，可以在這時候調查。讓雙方都問得到，就不會不公平。', id('040')],
      ['late', '太晚了，駁回。', 'flaw', law, '晚提出要說明原因，辯方也說明了。他的證詞和爭點有關，不能只用一句太晚來拒絕。', id('025')],
      ['paper', '請他寫下來，念給大家聽就好。', 'flaw', ['刑訴§159Ⅰ', '刑訴§166Ⅰ'], '人就在門外，可以直接問。只念他寫的字，檢察官就沒有機會問他。', id('025')],
    ]) },
    { id: id('025'), cam: c.helper, who: 'judge_a', law, text: '審判長，他人就在門外，說的事又和爭點有關。還是讓他進來，雙方都問得到。', next: id('030') },
    ok('我更正。准許，請證人進來。'), come, bike, how, day, bye];
  if (line === 'prosecutor') return [ask,
    { id: id('020'), cam: c.bench, who: 'presiding', law, text: '檢察官，對這個聲請有什麼意見？', choices: picks([
      ['fine', '「檢方不反對。請他具結，我們也要問他。」', 'ok', ['刑訴§2Ⅰ', '國法§64Ⅰ②'], '他說的對被告可能有利，你還是讓大家聽到。你也保留了問他的機會。', id('030')],
      ['late', '「太晚了，檢方反對。」', 'flaw', ['國法§64Ⅰ②', '刑訴§2Ⅰ'], '辯方說明過為什麼現在才提出。你只說太晚，大家會覺得你在怕什麼。', id('030')],
      ['plot', '「他一定是辯護人教出來的。」', 'flaw', ['刑訴§2Ⅰ'], '你還沒有問過他一句話。沒有根據的指控，傷到的是你自己。', id('030')],
    ]) }, ok(), come, bike, how, day, bye];
  if (line === 'defender') return [ask,
    { id: id('020'), cam: c.bench, who: 'presiding', law, text: '為什麼現在才提出來？', choices: picks([
      ['why', '「訪查紀錄上沒有他的名字，他昨天才願意出面。」', 'ok', law, '晚提出來，要說得出原因。你說的是事實，也有訪查紀錄可以對照。', id('030')],
      ['hold', '「我們想留到最後再說，效果比較好。」', 'flaw', law, '準備程序就是要讓雙方先知道有什麼證據。故意留到最後，法院可以不准。', id('025')],
    ]) },
    { id: id('025'), cam: c.bench, who: 'presiding', law, text: '證據不能這樣留著。不過這件事對被告很重要，不讓他說，也不公平。', next: id('030') },
    ok('准許。請證人進來。'), come, bike, how, day, bye];
  if (line === 'clerk') return [{ ...ask, next: id('030') }, ok(), come, bike, how, { ...day, next: id('080') },
    { id: id('080'), cam: 'recTop', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '名單上沒有他，你把他的名字補上去。他說的話，要怎麼記？', choices: picks([
      ['plain', '照記：「聽到機車停下，不久又發動。沒有看到人」。', 'ok', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '他聽到什麼、沒有看到什麼，都記下來了。', id('090'), [{ set: ['f.card.l', '證人許春滿：聽到機車停下，不久又發動。沒有看到人'] }]],
      ['name', '記：「高啟仁的機車停下，不久又發動」。', 'flaw', ['刑訴§41Ⅰ①'], '他沒有說是誰的機車。你把兩件事接在一起，變成他沒說過的話。', id('090'), [{ set: ['f.card.l', '證人許春滿：高啟仁的機車停下，不久又發動'] }]],
      ['none', '臨時加的證人，寫「證人許春滿到庭」就好。', 'flaw', ['刑訴§44Ⅰ⑦'], '臨時加的，也是證人。他說的話不在筆錄裡，以後就沒有人看得到。', id('090'), [{ set: ['f.card.l', '證人許春滿到庭'] }]],
    ]) },
    { id: id('090'), cam: 'recTop', stage: [{ write: '{f.card.l}' }], text: '你打完最後一個字，抬起頭。他還站在那裡，不知道可不可以走。', next: id('100') }, bye];
  if (line === 'juror') return [{ ...ask, next: id('030') }, ok(), come, bike, how, { ...day, next: id('080') },
    { id: id('080'), cam: 'c5View', law: ['國法§73Ⅰ'], text: '原本以為今天已經結束了。審判長問，還有沒有人要問他。', choices: picks([
      ['long', '「停下來到發動，大概隔了多久？」', 'ok', ['國法§73Ⅰ'], '你問的是他真的可能知道的事，也和那天晚上的時間有關。', id('090')],
      ['guess', '「你覺得是不是高先生？」', 'flaw', ['國法§73Ⅳ', '刑訴§160'], '他沒有看到人。你請他猜，他猜的也不能當證據。', id('095')],
      ['mute', '不問。他已經說了，他沒有看到。', 'discretion', ['國法§73Ⅰ'], '不問也可以。他知道的事，可能就只有這些。', id('100')],
    ]) },
    { id: id('090'), cam: c.witness, who: 'neighbor', text: '我在看電視，沒有看時鐘。一段廣告的時間吧，也可能再久一點。', next: id('100') },
    { id: id('095'), cam: c.bench, who: 'presiding', law: ['刑訴§160'], text: '證人只說自己聽到的、看到的。這個問題，請他不要回答。', next: id('100') }, bye];
  return [{ ...ask, next: id('030') }, ok(), come, { ...bike, next: id('055') },
    { id: id('055'), cam: c.witness, text: '你坐直了。那天晚上，你在車上的時候，也有人在那條巷子裡。', next: id('060') }, how, day, bye];
}

const PARTS = { coat, book, lane };
const NAMES = { coat: 'lab', book: 'led', lane: 'alley' } as const;
/** 接上後三張：after 是接在這一格後面，before 是插在這一格前面 */
export function insert(source: Node[], chapter: string, line: Line, cams: Cams, spots: { card: keyof typeof PARTS; after?: string; before?: string }[]): Node[] {
  const out = source.map((n) => ({ ...n }));
  for (const { card: name, after, before } of spots) {
    const target = `${chapter}.${after ?? before}`, i = out.findIndex((n) => n.id === target), gate = `${chapter}.${NAMES[name]}.000`;
    if (i < 0) throw new Error(`沒有這一格：${target}`);
    const cond = drawn(name), first = `${chapter}.${NAMES[name]}.010`;
    if (after) {
      const n = out[i]!, next = n.next!; n.next = gate;
      out.splice(i + 1, 0, { id: gate, branch: [{ if: cond, to: first }, ...(n.branch ?? [])], next }, ...PARTS[name](chapter, line, cams, next)); delete n.branch;
    } else {
      const to = (x: string) => x === target ? gate : x;
      for (const n of out) { if (n.next) n.next = to(n.next); if (n.choices) n.choices = n.choices.map((x) => ({ ...x, next: to(x.next) })); if (n.branch) n.branch = n.branch.map((x) => ({ ...x, to: to(x.to) })); }
      out.splice(i, 0, { id: gate, branch: [{ if: cond, to: first }], next: target }, ...PARTS[name](chapter, line, cams, target));
    }
  }
  return out;
}
