// 開發用（?dev=props、#dev-props）：單獨看每一樣物件。手上的東西由指定的人拿，桌上的東西放在它平常的位置。
import type { CamId, HeldId, ItemId, PictureId, RoleId, SceneId, SeatId, SpotId } from '../engine/types.ts';
import { isMobile } from '../scene/quality.ts';
import { Rig } from '../scene/rig.ts';

const CAST: [RoleId, SeatId?][] = [['defender', 'defender'], ['defendant', 'defendant'], ['witness_cai', 'witness'], ['citizen_1'], ['citizen_2'], ['citizen_3']];
const HELD: [HeldId, string, RoleId, CamId][] = [['cuffs', '手銬', 'defendant', 'defendant'], ['phone', '手機', 'citizen_2', 'crowd'], ['gun', '手槍', 'bailiff', 'bailiff'], ['syringe', '針筒', 'expert_fang', 'witness'], ['paper', '紙', 'witness_cai', 'witness'], ['oath', '舉右手', 'defender', 'defender']];
type Place = [scene: SceneId, at: SpotId, cam: CamId];
const WORK: Place = ['plant', 'work', 'plantTop'];
const EXHIBIT: Place = ['court', 'exhibit', 'exhibit'], DESK: Place = ['office', 'desk', 'deskTop'], BENCH: Place = ['court', 'bench', 'benchTop'], SLIP: Place = ['court', 'slip', 'benchTop'], ASKED: Place = ['selection', 'asked', 'askedTop'], TABLE: Place = ['briefing', 'table', 'tableTop'];
const ITEMS: Record<ItemId, [string, ...Place]> = {
  wrench: ['扳手', ...EXHIBIT], coat: ['外套', ...EXHIBIT], boxes: ['三箱卷證', 'office', 'floor', 'desk'], lunch: ['便當', ...DESK],
  badIndictment: ['起訴書', ...DESK], statement: ['警詢筆錄', ...DESK], list: ['證據清單', ...DESK], ruling: ['刑事裁定', ...DESK], oath: ['空白結文', ...DESK], ballot: ['評議簿', ...DESK],
  draft: ['判決草稿', ...DESK], returned: ['退回的草稿', ...DESK], judgment: ['刑事判決', ...BENCH], appeal: ['上級法院判決', ...DESK], bail: ['具保文件', 'court', 'defender', 'defender'],
  files: ['偵查卷', ...DESK], caseFile: ['審判卷', ...DESK], noteRefuse: ['紙條：拒絕證言', ...SLIP], noteAppeal: ['紙條：上訴', ...SLIP],
  no07: ['07 號', ...ASKED], no12: ['12 號', ...ASKED], no19: ['19 號', ...ASKED], no23: ['23 號', ...ASKED], no28: ['28 號', ...ASKED], no31: ['31 號', ...ASKED],
  drawBox: ['抽籤箱', ...ASKED], drawn3: ['抽出三張', ...ASKED], drawn6: ['抽出六張', ...ASKED], drawn8: ['抽出八張', ...ASKED],
  lunches: ['三個便當', ...TABLE], webPost: ['手機上的貼文', ...TABLE], slips: ['不記名的紙條', ...TABLE],
  surveyForm: ['調查表', ...DESK], friendPhone: ['朋友的訊息', ...DESK], groupPhone: ['群組', ...DESK], searchPhone: ['搜尋', ...DESK], motherPhone: ['媽媽來電', ...DESK], courtPhone: ['法院來電', ...DESK], notebook: ['筆記本', ...DESK],
  deskPhone: ['話機', ...DESK], twoCharges: ['兩份起訴書', ...DESK], servePaper: ['送達證書', ...DESK], noticePaper: ['到庭通知書', ...DESK], summonsPaper: ['傳票', ...DESK], minutesBook: ['審判筆錄', ...DESK], verdictCopy: ['判決正本', ...DESK], appealForm: ['上訴狀', ...DESK], opinionPaper: ['評議意見單', 'briefing', 'table', 'tableTop'], deathPaper: ['評議意見單：死刑', 'briefing', 'table', 'tableTop'], newsCourt: ['報紙：高院宣判', 'flower', 'table', 'fsTop'], newsDeath: ['報紙：執行', 'flower', 'table', 'fsTop'], lilies: ['百合花', 'flower', 'table', 'fsTop'], petition: ['聲請狀', ...DESK], audioPlayer: ['錄音', ...DESK],
  bankCard: ['提款卡', ...DESK], mailSlip: ['寄件單', ...DESK], cardCharge: ['起訴書：范育誠', ...DESK], bankOut: ['明細：領光了', ...DESK], bankLeft: ['明細：還有錢', ...DESK], loanChat: ['貸款專員的對話', ...DESK],
  chatAsk: ['對話：問過人頭帳戶', ...DESK], chatLoan: ['對話：只談貸款', ...DESK], oldLoan: ['銀行回函：貸過', ...DESK], noLoan: ['銀行回函：沒有', ...DESK], reportSame: ['報案：當天', ...DESK], reportLate: ['報案：四天後', ...DESK], suPaper: ['蘇玉琴的筆錄', ...DESK], dealPaper: ['調解筆錄', ...DESK], soloVerdict: ['一位法官的判決', ...DESK],
  ledgerPage: ['帳冊第四十三頁', ...DESK], labPaper: ['第二次鑑定報告', ...DESK],
  shoe: ['鞋印照片', ...WORK], hushPhone: ['手機訊息', ...WORK], callPhone: ['來電', ...DESK], searchPaper: ['搜索票', ...DESK], arrestPaper: ['拘票', ...DESK], scenePaper: ['勘察報告', ...DESK], detainPaper: ['羈押聲請書', ...DESK], pressPhone: ['記者來電', ...DESK], policyPaper: ['保險單', ...DESK], chargePaper: ['起訴書（乾淨）', ...DESK], dropPaper: ['不起訴處分書', ...DESK], orderPaper: ['執行指揮書', ...DESK], aidPhone: ['法律扶助來電', ...DESK], execPaper: ['執行令', ...DESK], stretcher: ['蓋著白布的推床', 'prison', 'floor', 'prDoor'], lying: ['刑場的墊子', 'chamber', 'floor', 'chMat'], hooded: ['戴頭罩的人', 'chamber', 'floor', 'chMat'], recorder: ['錄音機', 'prison', 'interview', 'prTop'], execRecord: ['執行筆錄', 'prison', 'interview', 'prTop'], wifePhone: ['沈太太來電', ...DESK], flightPaper: ['訂位紀錄', ...DESK], threatPaper: ['簡訊翻拍', ...DESK], appealPaper: ['抗告狀', ...DESK], requestPaper: ['調查證據聲請狀', ...DESK], visitNote: ['訪查紀錄', ...DESK], letters: ['兩封信', ...DESK],
  goods: ['手套、帆布、麻繩', 'shop', 'table', 'shTop'], ledger: ['帳冊', 'car', 'table', 'carSeat'], talkPhone: ['訊息：今天晚上', 'car', 'table', 'carSeat'], dialPhone: ['119', 'worksAfter', 'work', 'wkTop'], ticketPhone: ['訂位成功', 'hotel', 'table', 'hoTop'], homePhone: ['打給太太', 'car', 'table', 'carSeat'], carKey: ['車鑰匙', 'hotel', 'table', 'hoTop'],
  belongings: ['保管的東西', 'intake', 'table', 'inTop'], uniform: ['看守所的衣服', 'intake', 'table', 'inTop'], custodyPaper: ['押票', 'intake', 'table', 'inTop'],
  meal: ['看守所的飯', 'cell', 'table', 'ceTop'], noteSlip: ['紙條', 'cell', 'table', 'ceTop'], newspaper: ['報紙', 'cell', 'table', 'ceTop'], pills: ['藥袋', 'cell', 'table', 'ceTop'], handset: ['話筒', 'visitRoom', 'table', 'vwTop'],
};
const PICTURES: Record<PictureId, string> = {
  plan: '平面圖', injury: '受傷位置', cctv: '監視器', talk: '訊息：給羅永峻', hush: '訊息：給阮氏秋', threat: '訊息：高啟仁', policy: '保單', receipt: '購買紀錄', calls: '通聯', video: '視訊作證', statementShen: '筆錄：沈柏舟', statementCai: '筆錄：蔡萬壽', schedule: '審理計畫', openP: '檢方開審陳述', openD: '辯方開審陳述', issues: '爭點', flow: '評議的順序', terms: '殺人罪可以判多重',
};

/** 回傳離開這一頁時要呼叫的清理函式 */
export function showProps(root: HTMLElement): () => void {
  const button = (kind: string, id: string, name: string) => `<button type="button" data-kind="${kind}" data-id="${id}" aria-pressed="false">${name}</button>`;
  root.innerHTML = `
    <main class="court">
      <h1 class="hidden">物件</h1>
      <div class="view"></div>
      <p class="stats" role="status">人物載入中</p>
      <div class="panel">
        <div class="tools"><a class="button" href="#home">回首頁</a><button type="button" class="button" data-kind="none">全部收起來</button></div>
        <div class="shots" role="group" aria-label="手上的東西">${HELD.map(([id, name]) => button('held', id, name)).join('')}</div>
        <div class="shots" role="group" aria-label="桌上的東西">${Object.entries(ITEMS).map(([id, [name]]) => button('item', id, name)).join('')}</div>
        <div class="shots" role="group" aria-label="螢幕">${Object.entries(PICTURES).map(([id, name]) => button('picture', id, name)).join('')}</div>
      </div>
    </main>`;
  const status = root.querySelector<HTMLElement>('.stats')!;
  let rig: Rig;
  try {
    rig = new Rig(root.querySelector<HTMLElement>('.view')!, 'defense', isMobile(), ['court', 'office', 'selection', 'briefing', 'plant', 'prison', 'chamber', 'shop', 'worksAfter', 'car', 'hotel', 'intake', 'cell', 'visitRoom']);
  } catch (e) {
    console.error(e);
    status.textContent = '這台裝置無法建立 3D 畫面（WebGL2）。';
    return () => {};
  }
  const { stage, people } = rig;
  if (import.meta.env.DEV) Object.assign(window, { court: rig }); // 檢查用
  let gone = false;
  const seat = (scene: SceneId) => { for (const [id, at] of CAST) if (scene === 'court') people.put(id, at); else people.remove(id); };
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('button')];
  function show(kind: string, id = '') {
    const [, scene, at, cam] = kind === 'item' ? ITEMS[id as ItemId] : (['', 'court', undefined, undefined] as const);
    rig.enter(scene, 'day', '2027-01-01');
    rig.lay(at ? { [at]: id as ItemId } : {}, kind === 'picture' ? (id as PictureId) : undefined);
    for (const [what, , who] of HELD) people.hold(who, kind === 'held' && what === id ? what : undefined);
    seat(scene);
    stage.goTo(cam ?? (kind === 'picture' ? 'screen' : HELD.find((h) => kind === 'held' && h[0] === id)?.[3] ?? 'defense'), true);
    for (const b of buttons) if (b.dataset.id) b.setAttribute('aria-pressed', String(b.dataset.kind === kind && b.dataset.id === id));
  }
  for (const b of buttons) b.addEventListener('click', () => show(b.dataset.kind!, b.dataset.id));
  void people.load(CAST.map(([id, at]) => ({ id, kinds: [at ? 'table' : 'chair'] })), isMobile() ? 'lo' : 'hi', () => {}).then((ok) => {
    if (gone) return;
    status.textContent = ok < CAST.length ? '有些人物沒有載入。' : '';
    show('none');
  });
  return () => { gone = true; rig.dispose(); };
}
