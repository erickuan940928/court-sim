// 物件：手上和身上的東西、桌上的東西、螢幕上的畫面。已經放進 P7 成品，用實際角色在橫式和直式看過。
// 名稱、位置、鏡位的說明在 docs/SCENES.md S11。尺寸單位是公尺。
// 整份來自 docs/samples/props.ts，造型、尺寸、字、位置都不要改；只多了最後的 sweep。
import { INTERVIEW, WORK } from './rooms-inv.ts';
import { CAR_SEAT, CELL_TABLE, FLOWER_TABLE, MY_DESK, HOLDING_BENCH, HOTEL_TABLE, INTAKE_TABLE, SHOP_TABLE, VISIT_TABLE } from './rooms-life.ts';
import * as THREE from 'three';
import type { HeldId, ItemId, PictureId, SpotId } from '../engine/types.ts';

type DocId = Exclude<ItemId, 'bankCard' | 'loanChat' | 'chatAsk' | 'chatLoan' | 'wrench' | 'coat' | 'boxes' | 'lunch' | 'drawBox' | 'lunches' | 'webPost' | 'slips' | 'shoe' | 'hushPhone' | 'callPhone' | 'pressPhone' | 'aidPhone' | 'wifePhone' | 'letters' | 'goods' | 'ledger' | 'talkPhone' | 'dialPhone' | 'ticketPhone' | 'homePhone' | 'carKey' | 'belongings' | 'uniform' | 'meal' | 'noteSlip' | 'newspaper' | 'newsCourt' | 'newsDeath' | 'lilies' | 'pills' | 'handset' | 'deskPhone' | 'twoCharges' | 'audioPlayer' | 'friendPhone' | 'groupPhone' | 'searchPhone' | 'motherPhone' | 'courtPhone' | 'notebook' | 'stretcher' | 'lying' | 'hooded' | 'recorder' | `drawn${number}` | `no${number}`>;

const PI = Math.PI, V = THREE.Vector3;
const mat = (color: string, roughness = 0.7, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  cuff: mat('#8f979f', 0.28, 0.9), steel: mat('#aeb4ba', 0.32, 0.85), chrome: mat('#c3c8cd', 0.24, 0.9), black: mat('#17181a', 0.45), paper: mat('#f3f0e8', 0.85), board: mat('#b98f5c', 0.9), tape: mat('#d8c49a', 0.6),
  cart: mat('#7d838a', 0.45, 0.6), cloth: mat('#e8e9ea', 0.95), navy: mat('#2f3d57', 0.7), pink: mat('#d3a097', 0.8), coat: mat('#ffffff', 0.94, 0, { vertexColors: true }), rib: mat('#1d222c', 0.95), flag: mat('#e7c23a', 0.6), red: mat('#b3372c', 0.7),
  seam: mat('#c9d3d8', 0.4), bag: new THREE.MeshStandardMaterial({ color: '#f4f8fa', roughness: 0.12, transparent: true, opacity: 0.2, depthWrite: false }),
};
const part = (g: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

// ── 畫在紙上、螢幕上的字 ──
const SERIF = '"Noto Serif TC","Songti TC",serif', SANS = '"Noto Sans TC","PingFang TC",sans-serif';
type Pen = CanvasRenderingContext2D;
function canvas(w: number, h: number, draw: (c: Pen) => void) {
  const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const text = (c: Pen, s: string, x: number, y: number, size: number, color = '#1d1c1a', o: { font?: string; weight?: number; align?: CanvasTextAlign } = {}) => { c.font = `${o.weight ?? 500} ${size}px ${o.font ?? SANS}`; c.fillStyle = color; c.textAlign = o.align ?? 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const bar = (c: Pen, x: number, y: number, w: number, h = 7, color = '#c9c4b8') => { c.fillStyle = color; c.fillRect(x, y, w, h); };

// ── 文件 ──
const DOCS: Record<DocId, { title: string; kind: 'sheet' | 'cover' | 'note'; color?: 'navy' | 'pink'; lines?: number; draw?: (c: Pen) => void }> = {
  badIndictment: { title: '起訴書', kind: 'sheet', lines: 8, draw: c => mark(c, 500, ['被告素行不良，', '曾與人鬥毆。']) }, statement: { title: '警詢筆錄', kind: 'sheet', lines: 4, draw: c => mark(c, 350, ['後來我有動手。']) },
  list: { title: '證據清單', kind: 'sheet', lines: 0, draw: c => { for (let i = 0; i < 8; i++) { c.strokeStyle = '#8b8577'; c.lineWidth = 2; c.strokeRect(48, 150 + i * 62, 428, 62); bar(c, 64, 176 + i * 62, 60, 10, '#7a7466'); bar(c, 150, 176 + i * 62, 170 + i * 53 % 130, 10); } } },
  ruling: { title: '刑事裁定', kind: 'sheet', draw: signed }, judgment: { title: '刑事判決', kind: 'sheet', draw: signed }, appeal: { title: '刑事判決', kind: 'sheet', draw: c => text(c, '上級法院', 262, 140, 40, '#4a463e', { font: SERIF, align: 'center' }) },
  oath: { title: '證人結文', kind: 'sheet', lines: 6, draw: c => { text(c, '證人簽名', 56, 520, 44, '#1d1c1a', { font: SERIF }); c.strokeStyle = '#b3372c'; c.lineWidth = 4; c.strokeRect(250, 470, 220, 100); } },   // 簽名欄空白，只用在忘了具結的時候
  ballot: { title: '評議簿', kind: 'cover', color: 'navy' }, files: { title: '偵查卷', kind: 'cover', color: 'pink' }, caseFile: { title: '審判卷', kind: 'cover', color: 'pink' }, draft: { title: '判決草稿', kind: 'sheet' },
  returned: { title: '判決草稿', kind: 'sheet', draw: c => { c.fillStyle = '#f3f0e8'; c.fillRect(30, 268, 464, 150); c.save(); c.translate(262, 316); c.rotate(-0.07); ['評議不是這樣決定的，', '我不能簽名。'].forEach((l, i) => text(c, l, 0, i * 58, 43, '#b3372c', { font: SERIF, align: 'center' })); c.restore(); } },
  bail: { title: '具保文件', kind: 'sheet', lines: 7, draw: c => { text(c, '簽名', 60, 600, 40, '#1d1c1a', { font: SERIF }); sign(c, 170, 600, 1); } },
  searchPaper: { title: '搜索票', kind: 'sheet', lines: 7, draw: c => { text(c, '法官', 250, 600, 40, '#1d1c1a', { font: SERIF }); sign(c, 350, 600, 2); } },
  custodyPaper: { title: '押票', kind: 'sheet', lines: 0, draw: c => { ['被告：沈柏舟', '案由：殺人', '羈押二月', '禁止接見、通信'].forEach((l, i) => text(c, l, 56, 196 + i * 66, 44, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 2; i++) bar(c, 56, 470 + i * 40, 412 - i * 50); text(c, '法官', 190, 610, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 610, 1); } },
  arrestPaper: { title: '拘票', kind: 'sheet', lines: 0, draw: c => { ['案由：殺人', '理由：有逃亡的事實'].forEach((l, i) => text(c, l, 56, 210 + i * 70, 44, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 4; i++) bar(c, 56, 350 + i * 40, 412 - i * 50); text(c, '檢察官', 190, 610, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 610, 1); } },
  detainPaper: { title: '羈押聲請書', kind: 'sheet', lines: 7, draw: c => { text(c, '檢察官', 190, 610, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 610, 1); } },
  policyPaper: { title: '保險單', kind: 'sheet', lines: 0, draw: c => { ['投保日　2026 年 7 月', '提議人　羅永峻', '受益人　永峻印刷廠', '保險金額　1,500 萬元'].forEach((l, i) => text(c, l, 48, 210 + i * 76, 40, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 4; i++) bar(c, 48, 530 + i * 38, 412 - i * 40); } },
  chargePaper: { title: '起訴書', kind: 'sheet', lines: 0, draw: c => { ['被告　沈柏舟', '所犯法條　殺人罪，兩罪'].forEach((l, i) => text(c, l, 48, 200 + i * 70, 38, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 6; i++) bar(c, 48, 340 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '檢察官', 190, 640, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 640, 1); } },
  minutesBook: { title: '審判筆錄', kind: 'sheet', lines: 0, draw: c => { ['臺灣澄安地方法院', '被告　沈柏舟'].forEach((l, i) => text(c, l, 44, 180 + i * 62, 40, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 7; i++) bar(c, 44, 300 + i * 32, 430 - (i % 3 === 2 ? 170 : 0)); text(c, '審判長', 60, 580, 40, '#1d1c1a', { font: SERIF }); c.strokeStyle = '#8b8577'; c.lineWidth = 3; c.strokeRect(200, 550, 260, 58); text(c, '書記官', 60, 650, 40, '#1d1c1a', { font: SERIF }); sign(c, 260, 650, 2); } },
  verdictCopy: { title: '刑事判決', kind: 'sheet', lines: 0, draw: c => { for (let i = 0; i < 6; i++) bar(c, 44, 180 + i * 34, 430 - (i % 3 === 2 ? 170 : 0)); c.save(); c.translate(262, 470); c.rotate(-0.04); c.strokeStyle = '#b3372c'; c.lineWidth = 6; c.strokeRect(-190, -62, 380, 124); text(c, '正本證明', 0, -26, 44, '#b3372c', { font: SERIF, weight: 700, align: 'center' }); text(c, '與原本無異', 0, 30, 48, '#b3372c', { font: SERIF, weight: 700, align: 'center' }); c.restore(); text(c, '書記官', 190, 630, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 630, 2); } },
  appealForm: { title: '刑事上訴狀', kind: 'sheet', lines: 0, draw: c => { ['不服第一審判決，', '依法提起上訴。'].forEach((l, i) => text(c, l, 48, 210 + i * 70, 48, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 3; i++) bar(c, 48, 390 + i * 40, 412 - i * 90); text(c, '上訴人', 170, 620, 40, '#1d1c1a', { font: SERIF }); sign(c, 330, 620, 0); } },
  petition: { title: '刑事聲請狀', kind: 'sheet', lines: 0, draw: c => { ['請求播放法庭錄音，', '核對審判筆錄。'].forEach((l, i) => text(c, l, 48, 210 + i * 70, 48, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 4; i++) bar(c, 48, 390 + i * 40, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '聲請人', 170, 630, 40, '#1d1c1a', { font: SERIF }); sign(c, 330, 630, 1); } },
  servePaper: { title: '送達證書', kind: 'sheet', lines: 0, draw: c => { ['應受送達人　沈柏舟', '囑託　澄安看守所長官'].forEach((l, i) => text(c, l, 40, 200 + i * 70, 41, '#1d1c1a', { font: SERIF, weight: 700 })); c.strokeStyle = '#8b8577'; c.lineWidth = 3; c.strokeRect(40, 330, 444, 220); for (let i = 0; i < 4; i++) bar(c, 60, 366 + i * 44, 400 - (i % 2) * 120); text(c, '簽收', 60, 630, 42, '#1d1c1a', { font: SERIF }); } },
  noticePaper: { title: '到庭通知書', kind: 'sheet', lines: 0, draw: c => { ['候選國民法官', '選任期日　6 月 7 日', '附　說明書、調查表'].forEach((l, i) => text(c, l, 44, 200 + i * 76, 44, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 5; i++) bar(c, 44, 440 + i * 40, 420 - (i % 3 === 2 ? 150 : 0)); } },
  summonsPaper: { title: '傳票', kind: 'sheet', lines: 0, draw: c => { ['案由　殺人', '應到　2027 年 6 月', '處所　本院刑事法庭'].forEach((l, i) => text(c, l, 44, 200 + i * 76, 44, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 4; i++) bar(c, 44, 440 + i * 40, 420 - (i % 3 === 2 ? 150 : 0)); text(c, '審判長', 190, 640, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 640, 1); } },
  surveyForm: { title: '調查表', kind: 'sheet', lines: 0, draw: c => { text(c, '候選國民法官　20', 44, 180, 42, '#1d1c1a', { font: SERIF, weight: 700 }); ['認識被告或被害人嗎？', '有沒有看過相關新聞？', '有什麼事會很難公平？'].forEach((l, i) => { text(c, l, 44, 270 + i * 128, 40, '#1d1c1a', { font: SERIF, weight: 700 }); c.strokeStyle = '#8b8577'; c.lineWidth = 3; c.strokeRect(44, 300 + i * 128, 436, 62); }); } },
  opinionPaper: { title: '評議意見單', kind: 'sheet', lines: 0, draw: c => { ['羅永峻的部分', '何素雲的部分'].forEach((l, i) => { text(c, l, 44, 200 + i * 130, 44, '#1d1c1a', { font: SERIF, weight: 700 }); c.strokeStyle = '#8b8577'; c.lineWidth = 3; ['有罪', '無罪'].forEach((t, j) => { c.strokeRect(60 + j * 200, 244 + i * 130, 34, 34); text(c, t, 108 + j * 200, 262 + i * 130, 40, '#1d1c1a', { font: SERIF }); }); }); text(c, '代號', 44, 560, 40, '#1d1c1a', { font: SERIF }); text(c, '國民法官 5', 150, 560, 48, '#26324a', { font: SERIF, weight: 700 }); } },
  deathPaper: { title: '評議意見單', kind: 'sheet', lines: 0, draw: c => { text(c, '是否科處死刑', 44, 210, 54, '#1d1c1a', { font: SERIF, weight: 700 }); c.strokeStyle = '#8b8577'; c.lineWidth = 3; ['同意', '不同意'].forEach((t, j) => { c.strokeRect(60, 290 + j * 90, 44, 44); text(c, t, 126, 313 + j * 90, 50, '#1d1c1a', { font: SERIF }); }); text(c, '代號', 44, 560, 40, '#1d1c1a', { font: SERIF }); text(c, '國民法官 5', 150, 560, 48, '#26324a', { font: SERIF, weight: 700 }); } },
  dropPaper: { title: '不起訴處分書', kind: 'sheet', lines: 0, draw: c => { ['被告　沈柏舟', '犯罪嫌疑不足，不起訴'].forEach((l, i) => text(c, l, 48, 200 + i * 70, 38, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 6; i++) bar(c, 48, 340 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '檢察官', 190, 640, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 640, 1); } },
  execRecord: { title: '執行筆錄', kind: 'sheet', lines: 0, draw: c => { ['受執行人　沈柏舟', '執行完畢　20 時 50 分'].forEach((l, i) => text(c, l, 48, 200 + i * 70, 38, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 5; i++) bar(c, 48, 350 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '典獄長', 190, 580, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 580, 2); text(c, '檢察官', 190, 650, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 650, 1); } },
  flightPaper: { title: '訂位紀錄', kind: 'sheet', lines: 0, draw: c => { ['沈柏舟', '10 月 18 日', '往　馬尼拉'].forEach((l, i) => text(c, l, 48, 196 + i * 84, 66, '#1d1c1a', { font: SERIF, weight: 700 })); c.strokeStyle = '#8b8577'; c.lineWidth = 3; c.strokeRect(30, 450, 464, 220); text(c, '旅館登記人', 52, 510, 58, '#1d1c1a', { font: SERIF, weight: 700 }); text(c, '同事的名字', 52, 604, 66, '#b3372c', { font: SERIF, weight: 700 }); } },
  threatPaper: { title: '簡訊翻拍', kind: 'sheet', lines: 0, draw: c => { text(c, '高啟仁', 48, 210, 70, '#1d1c1a', { font: SERIF, weight: 700 }); text(c, '10 月 15 日', 48, 296, 54, '#4a463e', { font: SERIF, weight: 700 }); c.fillStyle = '#f3dfa3'; c.fillRect(24, 360, 476, 210); ['十六號再不還', '別怪我'].forEach((l, i) => text(c, l, 40, 418 + i * 92, 74, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 2; i++) bar(c, 48, 630 + i * 40, 412 - i * 150); } },
  appealPaper: { title: '刑事抗告狀', kind: 'sheet', lines: 0, draw: c => { ['被告　沈柏舟', '辯護人　溫若瑾'].forEach((l, i) => text(c, l, 48, 200 + i * 66, 40, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 6; i++) bar(c, 48, 340 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '辯護人', 190, 640, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 640, 2); } },
  ledgerPage: { title: '總帳　第 43 頁', kind: 'sheet', lines: 0, draw: c => { c.strokeStyle = '#6b5d45'; c.lineWidth = 10; c.strokeRect(5, 5, c.canvas.width - 10, c.canvas.height - 10); c.strokeStyle = '#a9a18c'; c.lineWidth = 2; for (let y = 306; y < 640; y += 62) { c.beginPath(); c.moveTo(30, y); c.lineTo(482, y); c.stroke(); } c.beginPath(); c.moveTo(300, 306); c.lineTo(300, 616); c.stroke(); [['紙張', '182,000'], ['油墨', '46,500'], ['電費', '31,200']].forEach(([a, b], i) => { text(c, a!, 44, 338 + i * 62, 36, '#1d1c1a', { font: SERIF }); text(c, b!, 470, 338 + i * 62, 36, '#1d1c1a', { font: SERIF, align: 'right' }); }); c.fillStyle = '#f3dfa3'; c.fillRect(24, 160, 464, 116); text(c, '四十萬，已還', 44, 218, 66, '#1f3f8f', { font: SERIF, weight: 700 }); } },
  labPaper: { title: '第二次鑑定', kind: 'sheet', lines: 0, draw: c => { c.strokeStyle = '#6b5d45'; c.lineWidth = 10; c.strokeRect(5, 5, c.canvas.width - 10, c.canvas.height - 10); text(c, '外套右邊袖口', 44, 210, 44, '#1d1c1a', { font: SERIF, weight: 700 }); text(c, '檢體太少', 44, 330, 62, '#1d1c1a', { font: SERIF, weight: 700 }); c.fillStyle = '#f3dfa3'; c.fillRect(24, 392, 464, 116); text(c, '沒有結論', 44, 450, 78, '#1d1c1a', { font: SERIF, weight: 700 }); } },
  // P17a：一張提款卡
  cardCharge: { title: '起訴書', kind: 'sheet', lines: 0, draw: c => { ['被告　范育誠', '幫助詐欺取財', '幫助洗錢'].forEach((l, i) => text(c, l, 48, 196 + i * 68, 46, '#1d1c1a', { font: SERIF, weight: i ? 500 : 700 })); text(c, '檢察官', 190, 416, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 416, 1); for (let i = 0; i < 6; i++) bar(c, 48, 480 + i * 34, 412 - (i % 3 === 2 ? 150 : 0)); } },
  mailSlip: { title: '寄件單', kind: 'sheet', lines: 0, draw: c => { ['寄件人　范育誠', '收件人　林專員', '內容　文件', '9 月 10 日'].forEach((l, i) => { text(c, l, 48, 210 + i * 86, 50, '#1d1c1a', { font: SERIF, weight: 700 }); bar(c, 40, 248 + i * 86, 444, 3); }); c.fillStyle = '#1d1c1a'; for (let i = 0; i < 44; i++) c.fillRect(56 + i * 9.4, 580, i * 7 % 3 + 2, 90); } },
  bankOut: { title: '交易明細', kind: 'sheet', lines: 0, draw: c => bank(c, ['9/9 提領　8,700', '餘額　42']) },
  bankLeft: { title: '交易明細', kind: 'sheet', lines: 0, draw: c => bank(c, ['9/10 餘額', '8,742']) },
  // P17b
  oldLoan: { title: '銀行回函', kind: 'sheet', lines: 0, draw: c => reply(c, ['機車貸款', '80,000 元'], '不需要提款卡') },
  noLoan: { title: '銀行回函', kind: 'sheet', lines: 0, draw: c => reply(c, ['范育誠'], '查無貸款紀錄') },
  reportSame: { title: '報案紀錄', kind: 'sheet', lines: 0, draw: c => reply(c, ['報案人　范育誠'], '9 月 14 日 17:50') },
  reportLate: { title: '報案紀錄', kind: 'sheet', lines: 0, draw: c => reply(c, ['報案人　范育誠'], '9 月 18 日 10:15') },
  suPaper: { title: '警詢筆錄', kind: 'sheet', lines: 0, draw: c => reply(c, ['蘇玉琴'], '轉到安全帳戶') },
  dealPaper: { title: '調解筆錄', kind: 'sheet', lines: 0, draw: c => { reply(c, ['賠償 120,000 元'], '每月 3,000 元'); text(c, '蘇玉琴', 60, 574, 40, '#1d1c1a', { font: SERIF }); sign(c, 200, 574, 1); text(c, '范育誠', 60, 642, 40, '#1d1c1a', { font: SERIF }); sign(c, 200, 642, 2); } },
  soloVerdict: { title: '刑事判決', kind: 'sheet', lines: 0, draw: c => { text(c, '被告　范育誠', 48, 196, 46, '#1d1c1a', { font: SERIF, weight: 700 }); for (let i = 0; i < 5; i++) bar(c, 48, 262 + i * 36, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '法官', 210, 500, 50, '#1d1c1a', { font: SERIF, weight: 700 }); sign(c, 340, 500, 2); } },
  visitNote: { title: '訪查紀錄', kind: 'sheet', lines: 0, draw: c => { text(c, '後巷　第三戶', 48, 210, 62, '#1d1c1a', { font: SERIF, weight: 700 }); c.fillStyle = '#f3dfa3'; c.fillRect(24, 290, 476, 210); ['晚上十點多，', '有機車停下來'].forEach((l, i) => text(c, l, 40, 348 + i * 92, 68, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 3; i++) bar(c, 48, 560 + i * 40, 412 - (i === 2 ? 150 : 0)); } },
  requestPaper: { title: '聲請調查證據', kind: 'sheet', lines: 0, draw: c => { ['被告　沈柏舟', '請求調查　高啟仁'].forEach((l, i) => text(c, l, 48, 200 + i * 72, 46, '#1d1c1a', { font: SERIF, weight: 700 })); for (let i = 0; i < 6; i++) bar(c, 48, 350 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '辯護人', 190, 640, 40, '#1d1c1a', { font: SERIF }); sign(c, 340, 640, 2); } },
  execPaper: { title: '執行令', kind: 'sheet', lines: 0, draw: c => { ['受刑人　沈柏舟', '死刑案件，准予執行', '令到三日內執行'].forEach((l, i) => text(c, l, 48, 200 + i * 70, 40, '#1d1c1a', { font: SERIF })); for (let i = 0; i < 4; i++) bar(c, 48, 430 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); } },
  orderPaper: { title: '執行指揮書', kind: 'sheet', lines: 0, draw: c => { ['受刑人　沈柏舟', '罪名　殺人罪，兩罪', '羈押日數'].forEach((l, i) => text(c, l, 48, 200 + i * 70, 38, '#1d1c1a', { font: SERIF })); c.strokeStyle = '#8b8577'; c.lineWidth = 2; c.strokeRect(236, 306, 220, 66); for (let i = 0; i < 4; i++) bar(c, 48, 430 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); text(c, '檢察官', 190, 640, 40, '#1d1c1a', { font: SERIF }); } },
  scenePaper: { title: '勘察報告', kind: 'sheet', lines: 3, draw: c => { for (const [x, y] of [[56, 320], [272, 320], [56, 500], [272, 500]] as const) { c.fillStyle = '#b9b4a8'; c.fillRect(x, y, 196, 150); c.fillStyle = '#8f8a7e'; c.fillRect(x + 14, y + 70, 168, 66); } } },
  noteRefuse: { title: '要告知他／可以拒絕證言', kind: 'note' }, noteAppeal: { title: '二十日，／向本院提出', kind: 'note' },
};
/** 回函、紀錄：上面是普通的字，重點用螢光筆標出來（P17b） */
function reply(c: Pen, top: string[], key: string) { top.forEach((l, i) => text(c, l, 48, 200 + i * 72, 50, '#1d1c1a', { font: SERIF, weight: 700 })); const y = 214 + top.length * 72; c.fillStyle = '#f3dfa3'; c.fillRect(24, y - 44, 476, 96); text(c, key, 40, y + 6, 58, '#1d1c1a', { font: SERIF, weight: 700 }); if (y < 340) for (let i = 0; i < 4; i++) bar(c, 48, y + 100 + i * 38, 412 - (i % 3 === 2 ? 150 : 0)); }
/** 帳戶明細：上面兩行每局不同，下面是蘇玉琴的錢（P17a） */
function bank(c: Pen, top: string[]) { c.fillStyle = '#f3dfa3'; c.fillRect(30, 156, 464, 170); top.forEach((l, i) => text(c, l, 48, 202 + i * 78, 56, '#1d1c1a', { weight: 700 })); ['11:20　匯入 120,000', '11:23　提領', '11:31　餘額不足'].forEach((l, i) => { text(c, l, 48, 400 + i * 84, 44, '#1d1c1a', { weight: 700 }); bar(c, 40, 438 + i * 84, 444, 3); }); }
/** 用螢光筆標出來的句子 */
function mark(c: Pen, y: number, lines: string[]) { c.fillStyle = '#f3dfa3'; c.fillRect(36, y - 40, 452, lines.length * 62 + 18); lines.forEach((l, i) => text(c, l, 56, y + i * 62, 50, '#1d1c1a', { font: SERIF, weight: 700 })); }
function signed(c: Pen) { for (let i = 0; i < 3; i++) { text(c, i ? '法官' : '審判長', 190, 560 + i * 56, 34, '#1d1c1a', { font: SERIF }); sign(c, 330, 560 + i * 56, i); } }
function sign(c: Pen, x: number, y: number, k: number) { c.strokeStyle = '#20365f'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 6); for (let i = 1; i < 9; i++) c.quadraticCurveTo(x + i * 14 - 8, y + Math.sin(i * 2.3 + k) * 22, x + i * 14, y + Math.cos(i * 1.7 + k * 2) * 12); c.stroke(); }
function doc(id: DocId) {
  const g = new THREE.Group(), d = DOCS[id], paper = '#f3f0e8';
  if (d.kind === 'note') {
    const face = canvas(560, 300, c => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, 560, 300); d.title.split('／').forEach((l, i) => text(c, l, 280, 106 + i * 92, 72, '#20365f', { font: SERIF, align: 'center' })); });
    part(g, new THREE.PlaneGeometry(0.19, 0.102), new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), 0, 0.002, 0, -PI / 2, 0, 0.1); return g;
  }
  const cover = d.kind === 'cover', h = cover ? 0.028 : 0.008, face = canvas(524, 742, c => {
    c.fillStyle = cover ? (d.color === 'navy' ? '#2f3d57' : '#d3a097') : paper; c.fillRect(0, 0, 524, 742);
    if (cover) { c.fillStyle = paper; c.fillRect(112, 120, 300, 300); text(c, d.title, 262, 270, 80, '#1d1c1a', { font: SERIF, weight: 700, align: 'center' }); return; }
    text(c, d.title, 262, 84, 66, '#1d1c1a', { font: SERIF, weight: 700, align: 'center' }); for (let i = 0; i < (d.lines ?? 9); i++) bar(c, 56, 176 + i * 38, 412 - (i % 4 === 3 ? 150 : 0)); d.draw?.(c);
  });
  const top = new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), side = cover ? M[d.color!] : M.paper; if (!cover) for (const i of [2, 1]) part(g, box(0.21, 0.003, 0.297), M.paper, i * 0.002, 0.0015, -i * 0.001, 0, i * 0.02);
  const m = new THREE.Mesh(box(0.21, h, 0.297), [side, side, top, side, side, side]); m.position.y = h / 2 + (cover ? 0 : 0.003); g.add(m); return g;
}
/** 便當 */
function lunches() { const g = new THREE.Group(); for (const [x, y, z, t] of [[-0.112, 0, 0.02, 0.05], [0.112, 0, 0, -0.04], [0.01, 0.062, 0.01, 0.22]] as const) { const o = lunch(); o.position.set(x, y, z); o.rotation.y = t; g.add(o); } return g; }
/** 不記名的紙條：一疊對折的，一張攤開 */
function slips() {
  const g = new THREE.Group(); for (const [x, z, t] of [[-0.2, 0.03, 0.4], [-0.13, -0.06, -0.3], [-0.24, -0.07, 1.1], [-0.15, 0.08, 0.9], [-0.27, 0.1, -0.5]] as const) { part(g, box(0.075, 0.003, 0.05), M.paper, x, 0.002, z, 0, t); part(g, box(0.075, 0.003, 0.05), M.paper, x, 0.012, z, 0.28, t); }
  const face = canvas(600, 380, c => { c.fillStyle = '#f6f3ec'; c.fillRect(0, 0, 600, 380); ['如果判錯了，', '怎麼辦？'].forEach((l, i) => text(c, l, 300, 145 + i * 92, 74, '#26324a', { font: SERIF, align: 'center' })); });
  part(g, new THREE.PlaneGeometry(0.26, 0.165), new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), 0.06, 0.003, 0.01, -PI / 2, 0, 0.06); return g;
}
/** 3 號推過來的手機，平放在桌上，亮著一篇爆料 */
function webPost() {
  const g = new THREE.Group(), w = 0.13, h = 0.25, face = canvas(390, 750, c => {
    c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, 390, 750); c.fillStyle = '#2f3d57'; c.fillRect(0, 0, 390, 84); text(c, '澄安大小事', 28, 44, 38, '#fff', { weight: 700 }); text(c, '匿名　昨天 22:14', 28, 122, 26, '#8b8577');
    ['【爆料】印刷廠', '命案的兇手，', '以前就打過人'].forEach((l, i) => text(c, l, 28, 186 + i * 62, 46, '#1d1c1a', { weight: 700 })); for (let i = 0; i < 6; i++) bar(c, 28, 380 + i * 40, i === 5 ? 180 : 334, 12); text(c, '讚 312　留言 87', 28, 690, 28, '#6d675b');
  });
  part(g, box(w, 0.009, h), M.black, 0, 0.0045, 0); part(g, new THREE.PlaneGeometry(w - 0.008, h - 0.008), new THREE.MeshBasicMaterial({ map: face }), 0, 0.0096, 0, -PI / 2); return g;
}
/** 一支平放的手機，畫面由 draw 畫 */
function handset(draw: (c: Pen) => void) {
  const g = new THREE.Group(), w = 0.13, h = 0.25; part(g, box(w, 0.009, h), M.black, 0, 0.0045, 0);
  part(g, new THREE.PlaneGeometry(w - 0.008, h - 0.008), new THREE.MeshBasicMaterial({ map: canvas(390, 750, draw) }), 0, 0.0096, 0, -PI / 2); return g;
}
/** 阮氏秋的手機：沈柏舟早上傳來的訊息（P10a） */
const hushPhone = () => handset(c => {
  c.fillStyle = '#e9edf0'; c.fillRect(0, 0, 390, 750); c.fillStyle = '#3d5a4c'; c.fillRect(0, 0, 390, 92); text(c, '沈柏舟', 28, 50, 42, '#fff', { weight: 700 }); text(c, '10 月 17 日　09:12', 195, 150, 28, '#5d6468', { align: 'center' });
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(22, 190, 346, 270, 22); c.fill(); ['警察問你', '就說你沒聽到', '我們吵架'].forEach((l, i) => text(c, l, 46, 246 + i * 78, 50, '#1d1c1a', { weight: 700 }));
});
/** 檢察官自己的手機，有人打來（P10a） */
const callPhone = (name = '江子睿', from = '北岸分局') => handset(c => {
  c.fillStyle = '#17212c'; c.fillRect(0, 0, 390, 750); text(c, name, 195, 230, 74, '#fff', { weight: 700, align: 'center' }); text(c, from, 195, 310, 38, '#b9c6d2', { align: 'center' });
  for (const [x, color] of [[110, '#b3372c'], [280, '#3c8a56']] as const) { c.fillStyle = color; c.beginPath(); c.arc(x, 590, 54, 0, PI * 2); c.fill(); }
});
/** 後巷的鞋印照片，旁邊有比例尺（P10a） */
function shoe() {
  const g = new THREE.Group(), face = canvas(720, 520, c => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 720, 520); c.fillStyle = '#8d8a80'; c.fillRect(24, 24, 672, 400); let seed = 5; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 700; i++) { c.fillStyle = random() > 0.5 ? 'rgba(60,58,52,.16)' : 'rgba(210,206,196,.16)'; c.fillRect(24 + random() * 664, 24 + random() * 392, 8, 6); }
    c.save(); c.translate(350, 215); c.rotate(-0.12); c.fillStyle = 'rgba(52,48,42,.5)'; c.beginPath(); c.ellipse(-70, 0, 125, 66, 0, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(150, 6, 62, 50, 0, 0, PI * 2); c.fill();
    c.strokeStyle = 'rgba(150,146,136,.75)'; c.lineWidth = 9; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-165 + i * 36, -46); c.lineTo(-150 + i * 36, 46); c.stroke(); } c.restore();
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#fff' : '#1d1c1a'; c.fillRect(110 + i * 50, 372, 50, 26); } text(c, '後巷　鞋印　無法比對', 360, 474, 44, '#1d1c1a', { weight: 700, align: 'center' });
  });
  part(g, box(0.3, 0.002, 0.217), M.paper, 0, 0.001, 0); part(g, new THREE.PlaneGeometry(0.3, 0.217), new THREE.MeshStandardMaterial({ map: face, roughness: 0.7 }), 0, 0.0025, 0, -PI / 2); return g;
}
function lunch() { const g = new THREE.Group(); part(g, box(0.2, 0.045, 0.15), M.board, 0, 0.0225, 0); part(g, box(0.205, 0.012, 0.155), M.paper, 0, 0.05, 0); part(g, box(0.012, 0.004, 0.158), M.red, -0.05, 0.0562, 0); for (const x of [0.03, 0.042]) part(g, box(0.006, 0.006, 0.19), M.tape, x, 0.0592, 0, 0, 0.35); return g; }

// ── 證物 ──
const tag = (g: THREE.Object3D, id: string, name: string, x: number, y: number, z: number) => part(g, new THREE.PlaneGeometry(0.17, 0.075), new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvas(440, 194, c => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 440, 194); c.fillStyle = '#b3372c'; c.fillRect(0, 0, 440, 50); text(c, '證物', 220, 27, 36, '#fff', { weight: 700, align: 'center' }); text(c, `${id}　${name}`, 220, 124, 62, '#1d1c1a', { weight: 700, align: 'center' }); }) }), x, y, z, -PI / 2);
/** 活動扳手，裝在透明證物袋裡。長 0.3 */
function wrench() {
  const g = new THREE.Group(), w = new THREE.Group(), cut = (s: THREE.Shape, depth: number, bevel = 0.0025) => { const e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 14 }); e.translate(0, 0, -depth / 2); e.rotateX(-PI / 2); return e; };
  const handle = new THREE.Shape(); handle.moveTo(-0.15, -0.012); handle.quadraticCurveTo(-0.163, 0, -0.15, 0.012); handle.lineTo(0.06, 0.0095); handle.lineTo(0.075, 0.02); handle.lineTo(0.09, 0.024); handle.lineTo(0.09, -0.024); handle.lineTo(0.072, -0.016); handle.lineTo(0.06, -0.0095); handle.closePath();
  const hole = new THREE.Path(); hole.absellipse(-0.143, 0, 0.0062, 0.0062, 0, PI * 2); handle.holes.push(hole);
  const head = new THREE.Shape(); head.moveTo(0.078, -0.03); head.quadraticCurveTo(0.1, -0.041, 0.122, -0.03); head.lineTo(0.124, -0.006); head.lineTo(0.112, -0.003); head.lineTo(0.112, 0.012); head.lineTo(0.15, 0.012); head.quadraticCurveTo(0.156, 0.03, 0.134, 0.038); head.quadraticCurveTo(0.1, 0.046, 0.078, 0.027); head.closePath();
  const jaw = new THREE.Shape(); jaw.moveTo(0.114, -0.026); jaw.lineTo(0.147, -0.024); jaw.quadraticCurveTo(0.153, -0.016, 0.15, -0.006); jaw.lineTo(0.114, -0.006); jaw.closePath();
  part(w, cut(handle, 0.009), M.steel); part(w, cut(head, 0.013, 0.003), M.steel); part(w, cut(jaw, 0.01), M.chrome);
  const groove = new THREE.Shape(); groove.moveTo(-0.118, -0.004); groove.lineTo(0.04, -0.003); groove.lineTo(0.04, 0.003); groove.lineTo(-0.118, 0.004); groove.closePath(); part(w, cut(groove, 0.0125, 0.0006), M.cart);
  part(w, new THREE.CylinderGeometry(0.0075, 0.0075, 0.017, 16), M.chrome, 0.101, 0, -0.0135 + 0.03, PI / 2); for (let i = 0; i < 5; i++) part(w, new THREE.TorusGeometry(0.0076, 0.0009, 5, 14), M.cart, 0.101, 0, 0.0095 + i * 0.0035);
  w.position.set(0.005, 0.012, -0.012); w.rotation.y = 0.2; g.add(w);
  part(g, box(0.42, 0.002, 0.25), M.bag, 0, 0.001, 0); part(g, box(0.42, 0.001, 0.25), M.bag, 0, 0.026, 0); part(g, box(0.42, 0.004, 0.018), M.red, 0, 0.024, -0.125); for (const x of [-1, 1]) part(g, box(0.006, 0.002, 0.25), M.seam, x * 0.207, 0.027, 0); part(g, box(0.42, 0.002, 0.006), M.seam, 0, 0.027, 0.122);
  tag(g, 'E3', '扳手', 0.105, 0.0275, 0.074); return g;
}
/** 深色外套，摺好攤在白紙上，領子在遠的那一邊。他的右袖在畫面左邊，摺過來放在最上面，袖口圈起來 */
function coat() {
  const g = new THREE.Group(), c = new THREE.Group(), D = 0.42, nx = 110, nz = 110, clamp = (t: number) => Math.max(0, Math.min(1, t)), smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const seg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => { const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)); return [Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)), t] as const; };
  const half = (z: number) => { const v = z / D + 0.5; return 0.1 + 0.105 * smooth(-0.05, 0.2, v) - 0.03 * smooth(0.965, 1.01, v) ** 2 + 0.003 * Math.sin(v * 19); };   // 肩窄、下襬寬
  const sleeves = [[0.185, -0.12, -0.06, 0.08, 0.05, 0.02], [-0.185, -0.12, 0.05, 0.135, 0.053, 0.03]] as const;   // 起點、終點、粗細、多高；後面那條是右袖
  const p: number[] = [], color: number[] = [], index: number[] = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const z = (j / nz - 0.5) * D, w = half(z), x = (i / nx * 2 - 1) * w, edge = Math.min(w - Math.abs(x), D / 2 - z, z + D / 2);
    let h = 0.034 * Math.sqrt(smooth(0, 0.045, edge)) + 0.0014 * Math.sin(x * 40 + z * 19) * smooth(0, 0.04, edge), tone = 1;
    if (Math.abs(x) < 0.0035 && edge > 0.004) { h += 0.002; tone = 2.6; }   // 拉鍊
    for (const [ax, az, bx, bz, r, lift] of sleeves) { const [d, t] = seg(x, z, ax, az, bx, bz), k = r * (1 - 0.24 * t); if (d < k) { h = Math.max(h, 0.03 + lift * smooth(0, 0.25, t) + 0.02 * Math.sqrt(1 - (d / k) ** 2) + 0.0018 * Math.sin(t * 40 + d * 60)); tone = t > 0.93 ? 0.62 : 0.72 + 0.36 * (1 - (d / k) ** 4); } else tone *= 0.55 + 0.45 * smooth(0, 0.022, d - k); }
    p.push(x, h, z); const k = 0.055 * tone; color.push(k * 0.82, k * 0.98, k * 1.35); if (i < nx && j < nz) { const q = i * (nz + 1) + j; index.push(q, q + 1, q + nz + 2, q, q + nz + 2, q + nz + 1); }
  }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); e.setIndex(index); e.computeVertexNormals();
  part(g, box(0.62, 0.002, 0.47), M.paper, 0, 0.001, 0.015); c.position.x = 0.06; g.add(c); part(c, e, M.coat, 0, 0.003, 0);
  part(c, new THREE.TorusGeometry(0.052, 0.018, 8, 26, PI * 1.5), M.rib, 0, 0.034, -0.148, -PI / 2, 0, -PI * 0.25).scale.set(1.12, 0.82, 0.9);   // 領子
  part(c, new THREE.TorusGeometry(0.036, 0.0024, 6, 32), M.red, 0.046, 0.089, 0.132, -PI / 2);   // 圈出袖口
  const flag = part(c, new THREE.ConeGeometry(0.017, 0.045, 4), M.flag, 0.115, 0.06, 0.135); flag.rotation.y = PI / 4;
  tag(g, 'E4', '外套', -0.222, 0.004, 0.19); return g;
}
/** 三箱偵查卷證，疊在推車上 */
function boxes() {
  const g = new THREE.Group(); part(g, box(0.62, 0.03, 0.46), M.cart, 0, 0.16, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) part(g, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), M.black, x * 0.25, 0.05, z * 0.18, 0, 0, PI / 2);
  const label = (i: number) => new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvas(440, 200, c => { c.fillStyle = '#f3f0e8'; c.fillRect(0, 0, 440, 200); text(c, `偵查卷證　${i}／3`, 220, 104, 56, '#1d1c1a', { weight: 700, align: 'center' }); }) });
  for (let i = 0; i < 3; i++) { const y = 0.175 + i * 0.27, t = [0, 0.05, -0.04][i], b = new THREE.Group(); b.position.y = y; b.rotation.y = t; g.add(b); part(b, box(0.5, 0.22, 0.36), M.board, 0, 0.11, 0); part(b, box(0.52, 0.045, 0.38), M.board, 0, 0.237, 0); part(b, box(0.07, 0.002, 0.384), M.tape, -0.1, 0.2605, 0); for (const s of [0, 1]) part(b, new THREE.PlaneGeometry(0.22, 0.1), label(i + 1), 0, 0.11, s ? -0.1815 : 0.1815, 0, s ? PI : 0); if (i === 2) part(b, new THREE.PlaneGeometry(0.22, 0.1), label(3), 0.09, 0.2608, 0.08, -PI / 2); }
  return g;
}
/** 候選人的號碼牌，立在桌上 */
function code(n: string) {
  const g = new THREE.Group(), face = new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvas(440, 260, c => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 440, 260); c.fillStyle = '#2f3d57'; c.fillRect(0, 0, 440, 54); text(c, '候選國民法官', 220, 29, 34, '#fff', { weight: 700, align: 'center' }); text(c, n, 220, 164, 170, '#1d1c1a', { weight: 700, align: 'center' }); }) });
  for (const s of [1, -1]) part(g, new THREE.PlaneGeometry(0.22, 0.13), face, 0, 0.062, s * 0.022, s > 0 ? -0.3 : 0.3, s > 0 ? 0 : PI, 0).rotation.order = 'YXZ'; return g;
}
/** 透明抽籤箱，裡面是號碼卡 */
function drawBox() {
  const g = new THREE.Group(), glass = M.bag; for (const [w, h, d, x, y, z] of [[0.3, 0.004, 0.22, 0, 0.004, 0], [0.004, 0.22, 0.22, -0.15, 0.114, 0], [0.004, 0.22, 0.22, 0.15, 0.114, 0], [0.3, 0.22, 0.004, 0, 0.114, -0.11], [0.3, 0.22, 0.004, 0, 0.114, 0.11]] as const) part(g, box(w, h, d), glass, x, y, z);
  for (const x of [-1, 1]) for (const z of [-1, 1]) part(g, box(0.008, 0.224, 0.008), M.seam, x * 0.15, 0.112, z * 0.11); for (const [w, d, x, z] of [[0.31, 0.05, 0, -0.088], [0.31, 0.05, 0, 0.088], [0.09, 0.13, -0.108, 0], [0.09, 0.13, 0.108, 0]]) part(g, box(w, 0.006, d), M.seam, x, 0.226, z);
  let seed = 11; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) part(g, box(0.075, 0.0016, 0.05), i % 4 ? M.paper : M.tape, (random() - 0.5) * 0.2, 0.012 + i * 0.0035, (random() - 0.5) * 0.14, (random() - 0.5) * 0.5, random() * PI, (random() - 0.5) * 0.4); return g;
}
/** 抽出來的卡，照順序排在桌上 */
const DRAWN = ['08', '14', '02', '26', '17', '05', '20', '11'];
function drawn(count: number) {
  const g = new THREE.Group(); DRAWN.slice(0, count).forEach((n, i) => { const spare = i > 5, face = new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvas(300, 360, c => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 300, 360); c.fillStyle = spare ? '#8a7a55' : '#2f3d57'; c.fillRect(0, 0, 300, 92); text(c, spare ? `備位 ${i - 5}` : `第 ${i + 1} 位`, 150, 48, 56, '#fff', { weight: 700, align: 'center' }); text(c, n, 150, 230, 170, '#1d1c1a', { weight: 700, align: 'center' }); }) }); part(g, new THREE.PlaneGeometry(0.115, 0.138), face, (i % 4 - 1.5) * 0.128, 0.003, i < 4 ? -0.078 : 0.078, -PI / 2, 0, [0.03, -0.02, 0.015, -0.035, 0.02, 0.03, -0.015, 0.01][i]); }); return g;
}
/** 提示證物時推到應訊台前面的小桌，高 0.8 */
export function exhibitTable() {
  const g = new THREE.Group(); part(g, box(0.86, 0.03, 0.56), M.cart, 0, 0.785, 0); part(g, box(0.8, 0.004, 0.5), M.cloth, 0, 0.802, 0); part(g, box(0.8, 0.02, 0.5), M.cart, 0, 0.28, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { part(g, box(0.03, 0.72, 0.03), M.cart, x * 0.4, 0.42, z * 0.25); part(g, new THREE.CylinderGeometry(0.035, 0.035, 0.025, 12), M.black, x * 0.4, 0.035, z * 0.25, 0, 0, PI / 2); } return g;
}
/** 推床，白布整個蓋住（P10g）。只有布的起伏，沒有露出任何部分 */
function stretcher() {
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: '#eceae4', roughness: 0.95 }), metal = new THREE.MeshStandardMaterial({ color: '#8f959a', roughness: 0.45, metalness: 0.7 });
  part(g, box(0.5, 0.05, 1.86), metal, 0, 0.66, 0); part(g, box(0.5, 0.06, 1.84), cloth, 0, 0.7, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { part(g, box(0.035, 0.6, 0.035), metal, x * 0.21, 0.36, z * 0.8); part(g, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), M.black, x * 0.21, 0.05, z * 0.8, 0, 0, PI / 2); }
  // 一整片布：高度沿著長邊緩緩變化，兩側垂下來
  const w = 24, l = 60, geo = new THREE.PlaneGeometry(0.98, 2.12, w, l), at = geo.getAttribute('position');
  const bump = (z: number, c: number, r: number) => Math.exp(-(((z - c) / r) ** 2));
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), z = at.getY(i), u = Math.abs(x), body = 0.1 + 0.075 * bump(z, 0.72, 0.13) + 0.09 * bump(z, 0.3, 0.3) + 0.045 * bump(z, -0.25, 0.4) + 0.07 * bump(z, -0.82, 0.09), end = Math.min(1, (1.06 - Math.abs(z)) / 0.14);
    const top = 0.76 + body * Math.max(0, 1 - (u / 0.3) ** 2) * end, drop = u > 0.31 ? (u - 0.31) * 1.75 : 0;
    at.setXYZ(i, Math.sign(x) * Math.min(u, 0.31 + (u - 0.31) * 0.12 * (u > 0.31 ? 1 : 0)) + (u > 0.31 ? 0.008 * Math.sin(z * 21) : 0), top - drop, -z);
  }
  geo.computeVertexNormals(); cloth.side = THREE.DoubleSide; const sheet = new THREE.Mesh(geo, cloth); sheet.castShadow = sheet.receiveShadow = true; g.add(sheet); return g;
}
/** 刑場的墊子上：麻醉以後趴著的人，毯子蓋到肩膀，頭罩蓋住整個頭（P10g）。沒有露出皮膚，也沒有傷 */
function lying() {
  const g = new THREE.Group(), blanket = new THREE.MeshStandardMaterial({ color: '#5c6268', roughness: 0.95, side: THREE.DoubleSide }), hood = new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.9 });
  const w = 20, l = 56, geo = new THREE.PlaneGeometry(0.76, 1.56, w, l), at = geo.getAttribute('position'), bump = (z: number, c: number, r: number) => Math.exp(-(((z - c) / r) ** 2));
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), z = at.getY(i), body = 0.1 + 0.11 * bump(z, 0.55, 0.3) + 0.09 * bump(z, -0.05, 0.25) + 0.03 * bump(z, -0.6, 0.2), end = Math.min(1, (0.8 - Math.abs(z)) / 0.08);
    at.setXYZ(i, x, 0.012 + body * Math.max(0, 1 - (Math.abs(x) / 0.33) ** 2) * (z > 0.6 ? 1 : end), -z);
  }
  geo.computeVertexNormals(); const sheet = new THREE.Mesh(geo, blanket); sheet.castShadow = sheet.receiveShadow = true; g.add(sheet);
  part(g, new THREE.SphereGeometry(0.115, 24, 18), hood, 0, 0.1, -0.97).scale.set(0.92, 0.85, 1.25); part(g, new THREE.SphereGeometry(0.2, 24, 16), hood, 0, 0.08, -0.77).scale.set(1.05, 0.6, 0.6);
  return g;
}
/** 沈柏舟寫的兩封信，信封上寫著給誰（P12c） */
function letters() {
  const g = new THREE.Group();
  for (const [name, x, z, t] of [['給 太太', -0.02, -0.09, 0.07], ['給 阮小姐', 0.025, 0.07, -0.06]] as const) {
    const o = new THREE.Group(), face = canvas(520, 300, c => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, 520, 300); c.strokeStyle = '#cfc6b0'; c.lineWidth = 3; c.strokeRect(4, 4, 512, 292); text(c, name, 260, 156, 92, '#26324a', { font: SERIF, weight: 700, align: 'center' }); });
    part(o, box(0.23, 0.005, 0.133), M.paper, 0, 0.0025, 0); part(o, new THREE.PlaneGeometry(0.23, 0.133), new THREE.MeshStandardMaterial({ map: face, roughness: 0.9 }), 0, 0.0055, 0, -PI / 2);
    o.position.set(x, 0, z); o.rotation.y = t; g.add(o);
  }
  return g;
}
/** 布做的頭罩，套住整個頭，到脖子收口（P10g3）。原點在頭的中心，y 軸朝頭頂 */
export function hood() {
  const profile: [number, number][] = [[0.001, 0.2], [0.05, 0.194], [0.095, 0.165], [0.124, 0.11], [0.136, 0.04], [0.138, -0.03], [0.128, -0.09], [0.12, -0.13], [0.122, -0.16], [0.126, -0.185]];
  const geo = new THREE.LatheGeometry(profile.reverse().map(([x, y]) => new THREE.Vector2(x, y)), 48), at = geo.getAttribute('position');
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), a = Math.atan2(z, x), k = 1 + 0.035 * Math.sin(a * 5 + y * 26) + 0.025 * Math.sin(a * 9 - y * 40) * (y < -0.05 ? 1.5 : 1); at.setXYZ(i, x * k * 0.95, y, z * k * 1.08); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#8d877a', roughness: 0.96, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
/** 錄音機，紅燈亮著（P10g） */
function recorder() {
  const g = new THREE.Group(); part(g, box(0.075, 0.022, 0.15), M.black, 0, 0.011, 0);
  part(g, new THREE.PlaneGeometry(0.056, 0.04), new THREE.MeshBasicMaterial({ map: canvas(280, 200, c => { c.fillStyle = '#c9d6c4'; c.fillRect(0, 0, 280, 200); text(c, '錄音中', 140, 70, 60, '#1d2a1d', { weight: 700, align: 'center' }); text(c, '05:58', 140, 145, 60, '#1d2a1d', { align: 'center' }); }) }), 0, 0.0225, -0.03, -PI / 2);
  part(g, new THREE.CylinderGeometry(0.007, 0.007, 0.003, 14), new THREE.MeshBasicMaterial({ color: '#ff3b2a' }), 0.024, 0.023, 0.015); part(g, new THREE.CylinderGeometry(0.013, 0.013, 0.004, 18), M.chrome, 0, 0.023, 0.04); g.scale.setScalar(1.5); return g;
}
/** 五金行買的東西：一打手套、摺好的帆布、一捆麻繩，還有收據（P13a） */
function goods() {
  const g = new THREE.Group(), rope = mat('#c2a472', 0.95), tarp = mat('#3f6fa3', 0.45);
  for (let i = 0; i < 4; i++) part(g, box(0.27, 0.022, 0.32), tarp, -0.24, 0.012 + i * 0.023, 0.02, 0, i % 2 * 0.02);
  for (let i = 0; i < 6; i++) { const o = new THREE.Group(); part(o, box(0.1, 0.014, 0.13), M.cloth, 0, 0, 0); part(o, box(0.1, 0.016, 0.025), M.navy, 0, 0, 0.075); for (let f = 0; f < 4; f++) part(o, box(0.02, 0.013, 0.07), M.cloth, -0.037 + f * 0.025, 0, -0.095); part(o, box(0.02, 0.013, 0.055), M.cloth, 0.062, 0, -0.03, 0, -0.6); o.position.set(0.03, 0.009 + i * 0.015, 0.03); o.rotation.y = (i % 3 - 1) * 0.07; g.add(o); }
  for (let i = 0; i < 6; i++) part(g, new THREE.TorusGeometry(0.075 + (i % 2) * 0.008, 0.011, 7, 26), rope, 0.26, 0.012 + i * 0.017, 0.02, PI / 2);
  part(g, box(0.17, 0.02, 0.022), rope, 0.26, 0.112, 0.02);
  const face = canvas(300, 420, c => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, 300, 420); text(c, '收據', 150, 50, 54, '#1d1c1a', { font: SERIF, weight: 700, align: 'center' }); ['手套　一打', '帆布　麻繩'].forEach((l, i) => text(c, l, 24, 140 + i * 62, 44, '#1d1c1a', { font: SERIF })); text(c, '統編　公司', 24, 300, 40, '#b3372c', { font: SERIF }); bar(c, 24, 360, 200); });
  part(g, new THREE.PlaneGeometry(0.105, 0.147), new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), 0.02, 0.003, 0.225, -PI / 2, 0, 0.06); return g;
}
/** 帳冊：硬殼、書背在左邊 */
function ledger() {
  const g = new THREE.Group(), skin = mat('#4a2f25', 0.75), face = canvas(480, 640, c => { c.fillStyle = '#4a2f25'; c.fillRect(0, 0, 480, 640); c.fillStyle = '#efe6cf'; c.fillRect(90, 130, 300, 210); text(c, '總帳', 240, 200, 84, '#1d1c1a', { font: SERIF, weight: 700, align: 'center' }); text(c, '永峻印刷廠', 240, 290, 44, '#1d1c1a', { font: SERIF, align: 'center' }); });
  part(g, box(0.235, 0.034, 0.315), M.paper, 0.004, 0.022, 0); part(g, box(0.25, 0.005, 0.33), skin, 0, 0.0025, 0); part(g, box(0.25, 0.005, 0.33), skin, 0, 0.0415, 0); part(g, box(0.008, 0.044, 0.33), skin, -0.124, 0.022, 0);
  part(g, new THREE.PlaneGeometry(0.25, 0.33), new THREE.MeshStandardMaterial({ map: face, roughness: 0.75 }), 0, 0.0447, 0, -PI / 2); part(g, box(0.03, 0.002, 0.07), M.flag, 0.128, 0.03, -0.06); return g;
}
/** 進看守所時交出來保管的東西：塑膠盤裡有皮夾、皮帶、婚戒、手錶 */
function belongings() {
  const g = new THREE.Group(), tray = mat('#8d98a3', 0.6), hide = mat('#3a2a20', 0.7), gold = new THREE.MeshStandardMaterial({ color: '#d9b45a', roughness: 0.25, metalness: 0.9 });
  part(g, box(0.46, 0.008, 0.32), tray, 0, 0.004, 0); for (const s of [-1, 1]) { part(g, box(0.46, 0.035, 0.008), tray, 0, 0.018, s * 0.158); part(g, box(0.008, 0.035, 0.32), tray, s * 0.228, 0.018, 0); }
  part(g, box(0.105, 0.02, 0.09), hide, -0.14, 0.019, -0.06, 0, 0.2); part(g, box(0.095, 0.004, 0.012), M.black, -0.14, 0.031, -0.03, 0, 0.2);
  for (let i = 0; i < 3; i++) part(g, new THREE.TorusGeometry(0.036 + i * 0.011, 0.005, 6, 30), hide, 0.11, 0.024, -0.055, PI / 2).scale.set(1, 1, 3.2); part(g, box(0.044, 0.034, 0.006), M.chrome, 0.172, 0.026, -0.055, 0, PI / 2);
  part(g, new THREE.TorusGeometry(0.012, 0.0026, 10, 32), gold, -0.03, 0.0115, 0.08, PI / 2); part(g, new THREE.CylinderGeometry(0.021, 0.021, 0.008, 28), M.chrome, 0.09, 0.014, 0.08); part(g, new THREE.CylinderGeometry(0.018, 0.018, 0.002, 28), M.paper, 0.09, 0.0195, 0.08); for (const s of [-1, 1]) part(g, box(0.06, 0.004, 0.02), hide, 0.09 + s * 0.048, 0.011, 0.08);
  return g;
}
/** 看守所的飯：塑膠碗、湯、湯匙。沒有筷子 */
function meal() {
  const g = new THREE.Group(), tray = mat('#a9b2ba', 0.55), bowl = mat('#c96f4a', 0.6), rice = mat('#f6f2e6', 0.95), veg = mat('#5f7f3c', 0.9), meat = mat('#8a5434', 0.8);
  part(g, box(0.36, 0.012, 0.25), tray, 0, 0.006, 0); for (const [x, z, r] of [[-0.09, 0.02, 0.066], [0.075, -0.045, 0.05], [0.08, 0.065, 0.045]] as const) part(g, new THREE.CylinderGeometry(r, r * 0.72, 0.05, 28), bowl, x, 0.037, z);
  part(g, new THREE.SphereGeometry(0.058, 20, 10, 0, PI * 2, 0, PI / 2), rice, -0.09, 0.058, 0.02).scale.y = 0.45; part(g, new THREE.CylinderGeometry(0.045, 0.045, 0.006, 24), veg, 0.075, 0.061, -0.045); for (let i = 0; i < 4; i++) part(g, box(0.024, 0.014, 0.018), i % 2 ? veg : meat, 0.06 + (i % 2) * 0.03, 0.068, -0.058 + Math.floor(i / 2) * 0.026, 0, i); part(g, new THREE.CylinderGeometry(0.04, 0.04, 0.006, 24), meat, 0.08, 0.059, 0.065);
  part(g, box(0.014, 0.004, 0.09), M.paper, 0.0, 0.016, 0.075); part(g, new THREE.SphereGeometry(0.018, 14, 8), M.paper, 0.0, 0.017, 0.024).scale.set(1, 0.3, 1.3); return g;
}
/** 要請人帶出去的紙條，摺過的痕跡還在 */
function noteSlip() {
  const g = new THREE.Group(), face = canvas(520, 360, c => { c.fillStyle = '#f7f3e4'; c.fillRect(0, 0, 520, 360); c.strokeStyle = '#d3cbb2'; c.lineWidth = 4; for (const x of [174, 346]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 360); c.stroke(); } ['阮小姐：', '開庭的時候', '就說你沒聽到'].forEach((l, i) => text(c, l, 34, 80 + i * 100, 66, '#26324a', { font: SERIF })); });
  part(g, new THREE.PlaneGeometry(0.21, 0.145), new THREE.MeshStandardMaterial({ map: face, roughness: 0.95, side: THREE.DoubleSide }), 0, 0.004, 0, -PI / 2, 0, 0.12); part(g, new THREE.CylinderGeometry(0.004, 0.004, 0.13, 10), M.navy, 0.15, 0.005, 0.02, PI / 2, 0, 0.3); return g;
}
/** 報紙：頭版是外流的那一句話 */
/** 包好的百合花，橫放在檯面上（P15d） */
function lilies() {
  const g = new THREE.Group(), wrap = part(g, new THREE.CylinderGeometry(0.085, 0.022, 0.3, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#d9cdb4', roughness: 0.9, side: THREE.DoubleSide }), 0, 0.075, 0.08);
  wrap.rotation.x = -PI / 2; const white = new THREE.MeshStandardMaterial({ color: '#fbfaf4', roughness: 0.6 }), green = new THREE.MeshStandardMaterial({ color: '#5d7f4a', roughness: 0.8 }), gold = new THREE.MeshStandardMaterial({ color: '#d8a33a', roughness: 0.7 });
  for (const [x, y, z] of [[-0.075, 0.09, -0.12], [0.07, 0.085, -0.14], [0, 0.13, -0.1], [0.005, 0.06, -0.19], [-0.05, 0.14, -0.16]] as const) {
    for (let i = 0; i < 6; i++) { const a = i * PI / 3, p = part(g, new THREE.SphereGeometry(1, 8, 6), white, x + Math.cos(a) * 0.036, y + 0.012, z + Math.sin(a) * 0.036); p.scale.set(0.042, 0.005, i % 2 ? 0.011 : 0.016); p.rotation.set(0, -a, 0.42); }
    for (let i = 0; i < 5; i++) part(g, new THREE.SphereGeometry(0.0035, 6, 5), gold, x + Math.cos(i * 1.26) * 0.012, y + 0.022, z + Math.sin(i * 1.26) * 0.012);
  }
  for (const [x, z, a] of [[-0.1, -0.05, 0.5], [0.1, -0.06, -0.5], [0.03, -0.24, 0.1]] as const) { const p = part(g, new THREE.SphereGeometry(1, 8, 6), green, x, 0.07, z); p.scale.set(0.014, 0.004, 0.06); p.rotation.y = a; }
  part(g, new THREE.CylinderGeometry(0.034, 0.034, 0.018, 16), new THREE.MeshStandardMaterial({ color: '#8c5a68', roughness: 0.6 }), 0, 0.075, 0.17).rotation.x = PI / 2; const all = new THREE.Group(); g.scale.setScalar(0.66); g.position.set(-0.1, 0, 0.03); g.rotation.y = 0.12; const two = g.clone(); two.position.x = 0.1; two.rotation.y = -0.12; all.add(g, two); return all;
}
function newspaper(head = '「他說他有動手」', sub = '印刷廠命案　警詢內容曝光') {
  const g = new THREE.Group(), face = canvas(720, 520, c => { c.fillStyle = '#efebe0'; c.fillRect(0, 0, 720, 520); c.fillStyle = '#26324a'; c.fillRect(24, 22, 672, 58); text(c, '北岸日報', 44, 52, 44, '#fff', { font: SERIF, weight: 700 }); text(c, head, 360, 146, 80, '#1d1c1a', { font: SERIF, weight: 700, align: 'center' }); text(c, sub, 360, 214, 38, '#1d1c1a', { font: SERIF, align: 'center' }); c.fillStyle = '#9aa0a6'; c.fillRect(24, 254, 300, 220); c.fillStyle = '#6f767d'; c.fillRect(60, 320, 230, 154); c.fillStyle = '#50565c'; c.fillRect(120, 370, 60, 104); for (let i = 0; i < 9; i++) bar(c, 348, 262 + i * 25, 340 - (i % 4 === 3 ? 120 : 0)); });
  part(g, box(0.42, 0.012, 0.3), M.paper, 0, 0.006, 0); part(g, new THREE.PlaneGeometry(0.42, 0.303), new THREE.MeshStandardMaterial({ map: face, roughness: 0.95 }), 0, 0.0126, 0, -PI / 2); return g;
}
/** 藥袋和兩顆藥 */
function pills() {
  const g = new THREE.Group(), face = canvas(300, 420, c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 300, 420); c.fillStyle = '#4c8a6d'; c.fillRect(0, 0, 300, 70); text(c, '藥袋', 150, 37, 46, '#fff', { weight: 700, align: 'center' }); text(c, '2613', 150, 128, 66, '#1d1c1a', { weight: 700, align: 'center' }); text(c, '睡前服用', 150, 208, 48, '#1d1c1a', { align: 'center' }); for (let i = 0; i < 4; i++) bar(c, 40, 264 + i * 34, 220 - i * 24); });
  part(g, box(0.12, 0.012, 0.168), M.paper, -0.05, 0.006, 0, 0, 0.12); part(g, new THREE.PlaneGeometry(0.12, 0.168), new THREE.MeshStandardMaterial({ map: face, roughness: 0.8 }), -0.05, 0.0126, 0, -PI / 2, 0, 0.12); part(g, new THREE.CylinderGeometry(0.028, 0.022, 0.05, 24), mat('#7fa8c9', 0.35), 0.11, 0.025, -0.05); for (let i = 0; i < 2; i++) part(g, new THREE.CylinderGeometry(0.0075, 0.0075, 0.005, 18), M.paper, 0.075 + i * 0.026, 0.003, 0.045 + i * 0.008); return g;
}
/** 接見室的話筒 */
function handsetPhone() {
  const g = new THREE.Group(), skin = mat('#20242a', 0.45); part(g, box(0.034, 0.024, 0.17), skin, 0, 0.034, 0); for (const s of [-1, 1]) { part(g, new THREE.CylinderGeometry(0.03, 0.027, 0.034, 24), skin, 0, 0.017, s * 0.078); part(g, new THREE.CylinderGeometry(0.02, 0.02, 0.002, 20), M.steel, 0, 0.0005, s * 0.078); }
  for (let i = 0; i < 16; i++) part(g, new THREE.TorusGeometry(0.009, 0.0024, 6, 14), skin, 0.04 + i * 0.0125, 0.011, 0.098 - Math.sin(i * 0.2) * 0.02, 0, PI / 2); g.rotation.y = 0.35; const o = new THREE.Group(); o.add(g); return o;
}
/** 看守所發的衣服，摺好，上面一塊號碼布 */
function uniform() {
  const g = new THREE.Group(), cloth = mat('#7f8a94', 0.95), face = canvas(320, 120, c => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, 320, 120); text(c, '2613', 160, 62, 88, '#1d1c1a', { weight: 700, align: 'center' }); });
  for (let i = 0; i < 3; i++) part(g, box(0.3 - i * 0.006, 0.026, 0.24 - i * 0.006), cloth, (i % 2) * 0.004, 0.013 + i * 0.027, 0, 0, (i - 1) * 0.02);
  for (const s of [-1, 1]) part(g, box(0.07, 0.008, 0.028), cloth, s * 0.036, 0.084, -0.085, 0, s * 0.5);
  part(g, new THREE.PlaneGeometry(0.128, 0.048), new THREE.MeshStandardMaterial({ map: face, roughness: 0.9 }), 0.05, 0.0812, 0.03, -PI / 2); return g;
}
/** 車鑰匙 */
function carKey() {
  const g = new THREE.Group(); part(g, box(0.042, 0.014, 0.075), M.black, 0, 0.008, 0); for (let i = 0; i < 2; i++) part(g, box(0.02, 0.003, 0.014), M.steel, 0, 0.0155, -0.012 + i * 0.022); part(g, box(0.009, 0.003, 0.05), M.chrome, 0, 0.008, -0.06);
  part(g, new THREE.TorusGeometry(0.017, 0.0016, 8, 26), M.chrome, 0, 0.003, 0.055, PI / 2); part(g, box(0.034, 0.004, 0.05), M.red, 0.012, 0.004, 0.096, 0, 0.4); g.scale.setScalar(1.7); return g;
}
/** 手機：傳給羅永峻的訊息、還沒撥出去的 119、訂位成功 */
const talkPhone = () => handset(c => note(c, '羅永峻', '16:08', ['今天晚上一定', '要講清楚，不然', '大家都不好過']));
const ticketPhone = () => handset(c => note(c, '訂位成功', '沈柏舟', ['10 月 18 日', '10:20', '飛　馬尼拉']));
const dialPhone = () => handset(c => { const W = c.canvas.width, H = c.canvas.height; c.fillStyle = '#0f1420'; c.fillRect(0, 0, W, H); text(c, '119', W / 2, H * 0.24, W * 0.34, '#ffffff', { weight: 600, align: 'center' }); for (let i = 0; i < 9; i++) { c.fillStyle = '#273044'; c.beginPath(); c.arc(W * (0.24 + (i % 3) * 0.26), H * (0.43 + Math.floor(i / 3) * 0.125), W * 0.095, 0, PI * 2); c.fill(); text(c, String(i + 1), W * (0.24 + (i % 3) * 0.26), H * (0.43 + Math.floor(i / 3) * 0.125), W * 0.1, '#e8ecf4', { align: 'center' }); } c.fillStyle = '#2f9e55'; c.beginPath(); c.arc(W / 2, H * 0.85, W * 0.12, 0, PI * 2); c.fill(); });
function note(c: Pen, name: string, sub: string, lines: string[]) { const W = c.canvas.width, H = c.canvas.height; c.fillStyle = '#eef1f5'; c.fillRect(0, 0, W, H); c.fillStyle = '#26324a'; c.fillRect(0, 0, W, H * 0.2); text(c, name, W / 2, H * 0.08, W * 0.13, '#ffffff', { weight: 700, align: 'center' }); text(c, sub, W / 2, H * 0.155, W * 0.085, '#c8d2e4', { align: 'center' }); c.fillStyle = '#cfe6c4'; c.fillRect(W * 0.05, H * 0.27, W * 0.9, H * 0.1 * lines.length + H * 0.06); lines.forEach((l, i) => text(c, l, W * 0.1, H * 0.35 + i * H * 0.1, W * 0.118, '#1d1c1a', { weight: 600 })); }
/** 國民法官線的手機畫面（P15a） */
const friendPhone = () => handset(c => { c.fillStyle = '#e9edf0'; c.fillRect(0, 0, 390, 750); c.fillStyle = '#5a4766'; c.fillRect(0, 0, 390, 92); text(c, '小潔', 28, 50, 44, '#fff', { weight: 700 }); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(20, 130, 350, 400, 22); c.fill(); c.fillStyle = '#2b2b30'; c.fillRect(38, 150, 314, 150); text(c, '爆', 195, 226, 104, '#e2574b', { weight: 700, align: 'center' }); ['印刷廠凶手的', '真面目', '超扯，快看'].forEach((l, i) => text(c, l, 40, 346 + i * 66, 46, '#1d1c1a', { weight: 700 })); });
const groupPhone = () => handset(c => { c.fillStyle = '#dfe7ee'; c.fillRect(0, 0, 390, 750); c.fillStyle = '#2f5d50'; c.fillRect(0, 0, 390, 92); text(c, '我們八個人（8）', 22, 50, 40, '#fff', { weight: 700 }); [['6 號', '在這裡聊', '應該沒關係吧'], ['6 號', '你們覺得', '他有沒有做？']].forEach(([who, a, b], i) => { const y = 122 + i * 236; text(c, who!, 28, y + 18, 32, '#5d6468', { weight: 700 }); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(22, y + 44, 330, 156, 20); c.fill(); text(c, a!, 44, y + 88, 46, '#1d1c1a', { weight: 700 }); text(c, b!, 44, y + 154, 46, '#1d1c1a', { weight: 700 }); }); });
const searchPhone = () => handset(c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 390, 750); text(c, '搜尋', 195, 170, 70, '#3b4a63', { weight: 700, align: 'center' }); c.strokeStyle = '#8f9bb0'; c.lineWidth = 4; c.beginPath(); c.roundRect(24, 250, 342, 92, 46); c.stroke(); text(c, '沈柏舟', 56, 298, 52, '#1d1c1a', { weight: 700 }); c.fillStyle = '#3b6fd4'; c.fillRect(222, 270, 4, 54); c.beginPath(); c.roundRect(110, 390, 170, 80, 16); c.fill(); text(c, '搜尋', 195, 432, 44, '#fff', { weight: 700, align: 'center' }); });
/** 攤開的筆記本。寫了什麼由 userData.write 更新，字照實際寬度斷行 */
function notebook() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ roughness: 0.9 }); part(g, box(0.35, 0.008, 0.245), M.navy, 0, 0.004, 0); part(g, box(0.336, 0.01, 0.232), M.paper, 0, 0.011, 0); const page = part(g, new THREE.PlaneGeometry(0.336, 0.232), m, 0, 0.0166, 0, -PI / 2); page.renderOrder = 1;
  const pen = part(g, new THREE.CylinderGeometry(0.004, 0.004, 0.14, 10), M.black, 0.205, 0.006, 0.02, PI / 2, 0, 0.2); pen.name = 'pen'; let now: string | undefined;
  g.userData['write'] = (lines: readonly string[] = []) => { const key = lines.join('\n'); if (key === now) return; now = key; m.map?.dispose(); m.map = canvas(1044, 720, c => {
    c.fillStyle = '#f6f2e6'; c.fillRect(0, 0, 1044, 720); c.fillStyle = '#c9d3df'; for (let y = 104; y < 700; y += 76) c.fillRect(30, y, 984, 3); c.fillStyle = '#e3a79b'; c.fillRect(74, 0, 3, 720); c.font = `600 56px ${SERIF}`; let y = 72;
    const rows = lines.flatMap((l) => { const out: string[] = []; let row = ''; for (const ch of l) { if (row && c.measureText(row + ch).width > (/[，。、：」』）？！]/.test(ch) ? 930 : 880)) { out.push(row); row = ''; } row += ch; } return [...out, row].map((s, i) => ({ s, i })); }).slice(-8);
    for (const r of rows) { if (!r.i) { c.fillStyle = '#26324a'; c.beginPath(); c.arc(50, y, 8, 0, PI * 2); c.fill(); } text(c, r.s, 96, y, 56, '#26324a', { font: SERIF, weight: 600 }); y += 76; }
  }); m.needsUpdate = true; }; (g.userData['write'] as () => void)(); return g;
}
/** 桌上的話機，話筒拿起來放在旁邊（P14a） */
function deskPhone() {
  const g = new THREE.Group(); part(g, box(0.2, 0.035, 0.21), M.black, 0.06, 0.018, 0); part(g, box(0.19, 0.02, 0.2), M.black, 0.06, 0.042, 0, 0.12);
  part(g, box(0.1, 0.004, 0.045), new THREE.MeshBasicMaterial({ color: '#b9d6c2' }), 0.095, 0.061, -0.058, 0.12); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) part(g, box(0.02, 0.006, 0.016), M.cart, 0.065 + i * 0.03, 0.054 - r * 0.0028, -0.014 + r * 0.025, 0.12);
  part(g, box(0.045, 0.026, 0.19), M.black, -0.13, 0.026, 0.01, 0, 0.25); for (const s of [-1, 1]) part(g, box(0.052, 0.034, 0.048), M.black, -0.13 + s * 0.02, 0.018, 0.01 + s * 0.075, 0, 0.25);
  for (let i = 0; i < 9; i++) part(g, new THREE.TorusGeometry(0.009, 0.0028, 6, 10), M.black, -0.1 + i * 0.012, 0.01, 0.105 - i * 0.002, 0, PI / 2); return g;
}
/** 放錄音的筆記型電腦，畫面上是聲波，中間有一段是平的（P14c） */
function audioPlayer() {
  const g = new THREE.Group(); part(g, box(0.34, 0.016, 0.23), M.cart, 0, 0.009, 0.03); part(g, box(0.29, 0.004, 0.1), M.black, 0, 0.018, 0.005); const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.085); lid.rotation.x = -0.3; g.add(lid); part(lid, box(0.34, 0.225, 0.008), M.black, 0, 0.113, 0);
  part(lid, new THREE.PlaneGeometry(0.322, 0.205), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvas(960, 612, c => { c.fillStyle = '#10202b'; c.fillRect(0, 0, 960, 612); text(c, '法庭錄音', 48, 74, 58, '#e8eef2', { weight: 700 }); text(c, '6 月 8 日～11 日', 912, 74, 46, '#9fb4c0', { align: 'right' }); for (let i = 0; i < 72; i++) { const flat = i > 38 && i < 54, q = flat ? 8 : 40 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 230; c.fillStyle = i < 44 ? '#f0c46a' : '#5f8fa8'; c.fillRect(48 + i * 12, 330 - q / 2, 7, q); } c.fillStyle = '#e8eef2'; c.fillRect(48 + 44 * 12, 170, 5, 320); text(c, '▶', 480, 545, 60, '#e8eef2', { align: 'center' }); }) }), 0, 0.113, 0.0045); g.scale.setScalar(0.78); return g;
}
/** 更正前後的兩份起訴書，並排（P14a） */
function twoCharges() { const g = new THREE.Group(); [['2 月 1 日收', -0.098, -0.04], ['2 月 3 日收', 0.098, 0.04]].forEach(([day, x, turn]) => { const p = item('chargePaper'); p.scale.setScalar(0.76); p.position.x = x as number; p.rotation.y = turn as number; const t = part(p, new THREE.PlaneGeometry(0.13, 0.045), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvas(260, 90, c => { c.fillStyle = '#fbe9e6'; c.fillRect(0, 0, 260, 90); c.strokeStyle = '#b3372c'; c.lineWidth = 6; c.strokeRect(3, 3, 254, 84); text(c, day as string, 130, 48, 42, '#b3372c', { weight: 700, align: 'center' }); }) }), 0, 0.02, 0.02, -PI / 2); t.renderOrder = 1; g.add(p); }); return g; }
/** 書記官的螢幕：玩家打進去的筆錄（P14a）。位置對齊桌上原有的螢幕 */
export function recordScreen() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ toneMapped: false }); g.position.set(-1.12, 0.75, -5.63); g.rotation.y = 0.35; g.visible = false; let now = '';
  const tilt = new THREE.Group(); tilt.position.set(0, 0.2315, -0.0045); tilt.rotation.x = 0.12; g.add(tilt); part(tilt, new THREE.PlaneGeometry(0.435, 0.255), m, 0, 0, 0, 0, PI);
  return { group: g, show(lines?: readonly string[]) {
    const key = (lines ?? []).join('\n'); g.visible = !!lines?.length; if (key === now) return; now = key; m.map?.dispose(); m.map = !lines?.length ? null : canvas(1024, 600, c => {
      c.fillStyle = '#f7f6f1'; c.fillRect(0, 0, 1024, 600); c.fillStyle = '#26324a'; c.fillRect(0, 0, 1024, 74); text(c, '筆錄', 32, 39, 42, '#ffffff', { weight: 700 });
      // 照實際寬度斷行，標點不放在行首
      c.font = `700 58px ${SANS}`; const wrap = (l: string) => { const out: string[] = []; let now = ''; for (const ch of l) { if (now && c.measureText(now + ch).width > (/[，。、：」』）？！]/.test(ch) ? 1010 : 940)) { out.push(now); now = ''; } now += ch; } return now ? [...out, now] : out; };
      const all = lines.map((l, i) => wrap(l).map((s) => ({ s, last: i === lines.length - 1 }))); while (all.length > 1 && all.flat().length > 5) all.shift(); const rows = all.flat().slice(-5); // 最多五列，選項出現時最新一行才不會被對話框蓋住
      rows.forEach((r, i) => { if (r.last) { c.fillStyle = '#fdf0c4'; c.fillRect(20, 92 + i * 70, 984, 68); } text(c, r.s, 32, 128 + i * 70, 58, '#1d1c1a', { weight: r.last ? 700 : 500 }); });
    }); m.needsUpdate = true;
  } };
}
/** 提款卡的照片，平放在桌上（P17a）。銀行名稱是虛構的 */
function bankCard() {
  const g = new THREE.Group(), face = canvas(860, 540, c => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 860, 540); const s = c.createLinearGradient(60, 60, 800, 480); s.addColorStop(0, '#2c6a5c'); s.addColorStop(1, '#173f4b'); c.fillStyle = s; c.beginPath(); c.roundRect(50, 40, 760, 460, 34); c.fill(); text(c, '澄安銀行', 100, 110, 58, '#fff', { weight: 700 }); c.fillStyle = '#d9b863'; c.beginPath(); c.roundRect(100, 190, 120, 92, 12); c.fill(); c.strokeStyle = '#a98a3e'; c.lineWidth = 4; for (const x of [140, 180]) { c.beginPath(); c.moveTo(x, 190); c.lineTo(x, 282); c.stroke(); } text(c, '••••　••••　••••', 100, 360, 60, '#fff', { weight: 700 }); text(c, '金融卡', 100, 446, 48, '#d7e6e2'); });
  part(g, box(0.3, 0.003, 0.188), M.paper, 0, 0.0015, 0); part(g, new THREE.PlaneGeometry(0.3, 0.188), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), 0, 0.0035, 0, -PI / 2); return g;
}
/** 和「貸款專員」的對話：最後一頁（P17a）；第六天問過的那一句、只談貸款的一頁（P17b） */
const chatPage = (day: string, says: [number, boolean, string[]][]) => handset(c => {
  c.fillStyle = '#e9edf0'; c.fillRect(0, 0, 390, 750); c.fillStyle = '#5b4a7a'; c.fillRect(0, 0, 390, 92); text(c, '林專員', 28, 50, 46, '#fff', { weight: 700 }); text(c, day, 195, 134, 30, '#5d6468', { align: 'center' });
  for (const [y, mine, lines] of says) { c.fillStyle = mine ? '#cfe8c6' : '#fff'; c.beginPath(); c.roundRect(mine ? 96 : 18, y, 276, 40 + lines.length * 60, 22); c.fill(); lines.forEach((l, i) => text(c, l, mine ? 118 : 40, y + 50 + i * 60, 46, '#1d1c1a', { weight: 700 })); }
});
const loanChat = () => chatPage('9 月 10 日', [[168, true, ['卡片寄出了']], [290, false, ['收到', '放心，我們', '是正派公司']], [534, true, ['什麼時候', '會撥款？']]]);
const chatAsk = () => chatPage('9 月 5 日', [[168, true, ['這樣會不會', '變成', '人頭帳戶？']], [412, false, ['不會', '我們有合約', '放心']]]);
const chatLoan = () => chatPage('9 月 5 日', [[168, true, ['可以借多少']], [290, false, ['十五萬', '分三十六期']], [472, true, ['要準備', '什麼資料？']]]);
const plain = (id: ItemId): THREE.Group => id === 'bankCard' ? bankCard() : id === 'loanChat' ? loanChat() : id === 'chatAsk' ? chatAsk() : id === 'chatLoan' ? chatLoan() : id === 'notebook' ? notebook() : id === 'newsCourt' ? newspaper('印刷廠命案宣判', '高等法院　維持第一審判決') : id === 'newsDeath' ? newspaper('沈柏舟　執行死刑', '印刷廠命案　昨天晚上') : id === 'lilies' ? lilies() : id === 'friendPhone' ? friendPhone() : id === 'groupPhone' ? groupPhone() : id === 'searchPhone' ? searchPhone() : id === 'motherPhone' ? callPhone('媽媽', '來電') : id === 'courtPhone' ? callPhone('地方法院', '來電') : id === 'audioPlayer' ? audioPlayer() : id === 'deskPhone' ? deskPhone() : id === 'twoCharges' ? twoCharges() : id === 'goods' ? goods() : id === 'ledger' ? ledger() : id === 'carKey' ? carKey() : id === 'belongings' ? belongings() : id === 'uniform' ? uniform() : id === 'meal' ? meal() : id === 'noteSlip' ? noteSlip() : id === 'newspaper' ? newspaper() : id === 'pills' ? pills() : id === 'handset' ? handsetPhone() : id === 'talkPhone' ? talkPhone() : id === 'ticketPhone' ? ticketPhone() : id === 'dialPhone' ? dialPhone() : id === 'homePhone' ? callPhone('沈太太', '通話中') : id === 'recorder' ? recorder() : id === 'lying' || id === 'hooded' ? lying() : id === 'stretcher' ? stretcher() : id === 'wrench' ? wrench() : id === 'coat' ? coat() : id === 'boxes' ? boxes() : id === 'lunch' ? lunch() : id === 'lunches' ? lunches() : id === 'webPost' ? webPost() : id === 'slips' ? slips() : id === 'shoe' ? shoe() : id === 'hushPhone' ? hushPhone() : id === 'callPhone' ? callPhone() : id === 'aidPhone' ? callPhone('律師派案', '法律扶助') : id === 'letters' ? letters() : id === 'wifePhone' ? callPhone('沈太太', '來電') : id === 'pressPhone' ? callPhone('報社記者', '澄安新聞') : id === 'drawBox' ? drawBox() : id === 'drawn3' ? drawn(3) : id === 'drawn6' ? drawn(6) : id === 'drawn8' ? drawn(8) : /^no\d/.test(id) ? code(id.slice(2)) : doc(id as DocId);
/** 證物桌是白的，離鏡頭又遠：這兩張放大、加邊框（P16b） */
export const item = (id: ItemId): THREE.Group => { const g = plain(id); if (id === 'ledgerPage' || id === 'labPaper') g.scale.set(1.7, 1, 1.7); return g; };

/** 每個場景裡，東西放在哪裡：位置、轉向。boxes 直接放地上，不放桌子 */
export const SPOTS: Record<'court' | 'detentionCourt' | 'office' | 'selection' | 'courtCitizen' | 'briefing' | 'plant' | 'station' | 'prison' | 'chamber' | 'jailVisit' | 'shop' | 'works' | 'worksAfter' | 'car' | 'hotel' | 'stationSuspect' | 'holding' | 'intake' | 'cell' | 'jailMeet' | 'visitRoom' | 'prisonMeet' | 'clerkRoom' | 'flower' | 'myRoom', Partial<Record<SpotId, { at: [number, number, number]; turn: number }>>> = {
  court: { exhibit: { at: [0, 0.804, -4.5], turn: 0 }, bench: { at: [-0.16, 1.15, -7.42], turn: PI }, slip: { at: [0.045, 1.15, -7.44], turn: PI }, defender: { at: [-3.2, 0.75, -4.02], turn: -PI / 2 }, defendant: { at: [-3.2, 0.75, -2.85], turn: -PI / 2 } },
  detentionCourt: { defender: { at: [-3.2, 0.75, -4.02], turn: -PI / 2 } },
  flower: { table: { at: [...FLOWER_TABLE], turn: PI } }, myRoom: { desk: { at: [...MY_DESK], turn: PI } },
  clerkRoom: { desk: { at: [-0.25, 0.75, -0.68], turn: PI }, floor: { at: [-1.35, 0, 1.0], turn: PI } },
  office: { desk: { at: [-0.25, 0.75, -0.68], turn: PI }, floor: { at: [-0.78, 0, 1.75], turn: PI } },
  selection: { asked: { at: [0, 0.75, -1.4], turn: PI } }, courtCitizen: { seatR: { at: [-5.54, 1.15, -6.715], turn: PI + 0.474 }, seat5: { at: [-4.28, 1.15, -7.292], turn: PI + 0.377 }, defendant: { at: [-4.0, 0.75, -2.85], turn: -PI / 2 }, exhibit: { at: [0, 0.804, -4.5], turn: 0 }, bench: { at: [-0.16, 1.15, -8.02], turn: PI }, slip: { at: [0.045, 1.15, -8.04], turn: PI } }, briefing: { table: { at: [0, 0.75, -1.25], turn: PI } }, plant: { work: { at: [...WORK], turn: PI } },
  station: { interview: { at: [...INTERVIEW], turn: PI } }, prison: { interview: { at: [...INTERVIEW], turn: PI }, floor: { at: [-1.62, 0, 0.95], turn: 0 } }, chamber: { floor: { at: [0, 0.1, 1.4], turn: PI / 2 } }, jailVisit: { interview: { at: [...INTERVIEW], turn: PI } },
  shop: { table: { at: [...SHOP_TABLE], turn: PI } }, works: { work: { at: [...WORK], turn: PI } }, worksAfter: { work: { at: [...WORK], turn: PI } }, car: { table: { at: [...CAR_SEAT], turn: PI - 1.0 } }, hotel: { table: { at: [...HOTEL_TABLE], turn: PI / 2 } },
  stationSuspect: { interview: { at: [...INTERVIEW], turn: PI } }, holding: { table: { at: [...HOLDING_BENCH], turn: PI / 2 } }, intake: { table: { at: [...INTAKE_TABLE], turn: PI } }, cell: { table: { at: [...CELL_TABLE], turn: PI } }, jailMeet: { interview: { at: [...INTERVIEW], turn: PI } }, visitRoom: { table: { at: [...VISIT_TABLE], turn: PI } }, prisonMeet: { interview: { at: [...INTERVIEW], turn: PI }, floor: { at: [-1.62, 0, 0.95], turn: 0 } },
};

// ── 手上、身上的東西 ──
export interface Held { object: THREE.Group; hands: { sit: Reach; chair: Reach; stand: Reach }; place(wrists: { L: THREE.Vector3; R: THREE.Vector3 }, palms: { L: THREE.Vector3; R: THREE.Vector3 }, root: THREE.Object3D): void }
/** 手腕要到的位置，用人物自己的座標：x 正的是他的左邊，z 正的是他的前面。沒寫的那隻手照原本的動作 */
type Reach = { L?: [number, number, number]; R?: [number, number, number] };
export function held(id: HeldId): Held {
  const object = new THREE.Group(), mid = new V();
  if (id === 'cuffs') {
    const rings = [0, 1].map(() => { const r = new THREE.Group(); part(r, new THREE.TorusGeometry(0.036, 0.0052, 8, 28), M.cuff).scale.set(1, 0.88, 1.9); part(r, box(0.024, 0.032, 0.02), M.cuff, 0.039, 0, 0); object.add(r); return r; });
    const links = [0, 1, 2, 3, 4].map(() => { const l = part(object, new THREE.TorusGeometry(0.0105, 0.0026, 6, 12), M.cuff); return l; }), up = new V(0, 1, 0), z = new V(0, 0, 1);
    return { object, hands: { sit: { L: [0.088, 0.835, 0.38], R: [-0.088, 0.835, 0.38] }, chair: { L: [0.088, 0.64, 0.3], R: [-0.088, 0.64, 0.3] }, stand: { L: [0.09, 0.95, 0.24], R: [-0.09, 0.95, 0.24] } },
      place(wrists, palms) {
        (['L', 'R'] as const).forEach((s, i) => { const axis = palms[s].clone().sub(wrists[s]).normalize(), other = wrists[s === 'L' ? 'R' : 'L'], x = other.clone().sub(wrists[s]); x.addScaledVector(axis, -x.dot(axis)).normalize(); const y = axis.clone().cross(x); rings[i].quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, axis)); rings[i].position.copy(wrists[s]).addScaledVector(axis, 0.004); });
        const a = wrists.L.clone().lerp(wrists.R, 0.26), b = wrists.R.clone().lerp(wrists.L, 0.26), dir = b.clone().sub(a).normalize();
        links.forEach((l, i) => { l.position.lerpVectors(a, b, (i + 0.5) / links.length); l.position.y -= 0.007 * Math.sin(PI * (i + 0.5) / links.length); l.quaternion.setFromUnitVectors(z, i % 2 ? up : dir.clone().cross(up).normalize()); });
      } };
  }
  if (id === 'oath') { const hands = { R: [-0.27, 2.05, 0.08] as [number, number, number] }; return { object, hands: { sit: hands, chair: hands, stand: hands }, place() {} }; }   // 舉右手向上伸直
  // 刑場（P10g）：法警的手槍，兩手握著、朝前下方；法醫師的針筒，針頭套著蓋子
  if (id === 'gun') {
    const steel = new THREE.MeshStandardMaterial({ color: '#23262a', roughness: 0.4, metalness: 0.6 });
    part(object, box(0.026, 0.034, 0.19), steel, 0, 0.035, 0.07); part(object, box(0.024, 0.024, 0.15), M.black, 0, 0.01, 0.06); part(object, box(0.028, 0.1, 0.044), M.black, 0, -0.045, 0, -0.18); part(object, new THREE.TorusGeometry(0.018, 0.0035, 8, 18), M.black, 0, -0.012, 0.045, 0, PI / 2);
    const hands = { L: [0.035, 1.02, 0.36] as [number, number, number], R: [-0.035, 1.02, 0.36] as [number, number, number] };
    return { object, hands: { sit: hands, chair: hands, stand: hands }, place(_, palms, root) { mid.addVectors(palms.L, palms.R).multiplyScalar(0.5); object.position.copy(mid); object.quaternion.copy(root.quaternion); object.rotateX(0.75); object.translateY(0.03); object.translateZ(0.02); } };
  }
  if (id === 'syringe') {
    part(object, new THREE.CylinderGeometry(0.009, 0.009, 0.085, 16), new THREE.MeshStandardMaterial({ color: '#dfe9ef', roughness: 0.25 }), 0, 0, 0); part(object, new THREE.CylinderGeometry(0.004, 0.004, 0.045, 10), M.chrome, 0, -0.06, 0); part(object, new THREE.CylinderGeometry(0.012, 0.012, 0.004, 14), M.chrome, 0, -0.083, 0); part(object, new THREE.CylinderGeometry(0.0055, 0.0045, 0.045, 12), new THREE.MeshStandardMaterial({ color: '#d98a3d', roughness: 0.6 }), 0, 0.065, 0);
    const hands = { R: [-0.16, 1.28, 0.33] as [number, number, number] };
    return { object, hands: { sit: hands, chair: hands, stand: hands }, place(_, palms, root) { object.position.copy(palms.R); object.quaternion.copy(root.quaternion); object.translateY(0.035); object.translateZ(0.025); object.rotateZ(-0.35); } };
  }
  if (id === 'phone') {
    part(object, box(0.074, 0.152, 0.008), M.black); part(object, box(0.026, 0.026, 0.003), M.black, 0.019, 0.055, 0.0055); part(object, new THREE.CylinderGeometry(0.0065, 0.0065, 0.004, 14), M.chrome, 0.019, 0.055, 0.007, PI / 2); part(object, new THREE.CylinderGeometry(0.0025, 0.0025, 0.003, 8), new THREE.MeshBasicMaterial({ color: '#ff5a48' }), -0.02, 0.06, 0.005, PI / 2);
    part(object, new THREE.PlaneGeometry(0.068, 0.144), new THREE.MeshBasicMaterial({ color: '#9fb6c9' }), 0, 0, -0.0045, 0, PI);
    const hands = { R: [-0.1, 1.17, 0.36] as [number, number, number] };
    return { object, hands: { sit: hands, chair: hands, stand: { R: [-0.1, 1.42, 0.36] } }, place(_, palms, root) { object.position.copy(palms.R); object.position.y += 0.03; object.quaternion.copy(root.quaternion); object.translateX(0.02); object.translateZ(0.034); object.rotateX(-0.08); } };
  }
  const face = canvas(420, 594, c => { c.fillStyle = '#f6f3ec'; c.fillRect(0, 0, 420, 594); for (let i = 0; i < 11; i++) bar(c, 46, 120 + i * 36, 328 - (i % 4 === 3 ? 120 : 0)); bar(c, 130, 56, 160, 20, '#4a463e'); });
  part(object, box(0.21, 0.297, 0.0015), M.paper); part(object, new THREE.PlaneGeometry(0.21, 0.297), new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), 0, 0, -0.0012, 0, PI);
  return { object, hands: { sit: { L: [0.115, 0.86, 0.33], R: [-0.115, 0.86, 0.33] }, chair: { L: [0.115, 0.86, 0.33], R: [-0.115, 0.86, 0.33] }, stand: { L: [0.115, 1.17, 0.29], R: [-0.115, 1.17, 0.29] } },
    place(_, palms, root) { mid.addVectors(palms.L, palms.R).multiplyScalar(0.5); object.quaternion.copy(root.quaternion); object.position.copy(mid); object.rotateX(0.62); object.translateY(0.075); object.translateZ(-0.012); } };
}

/** 把手臂帶到指定的位置。每一格畫面在動作更新之後呼叫；上臂、前臂要放進 Actor 每格還原的骨頭名單，和脖子、下巴一樣 */
export class Arms {
  private bones: Record<'L' | 'R', { upper: THREE.Object3D; fore: THREE.Object3D; hand: THREE.Object3D; finger: THREE.Object3D }>;
  private weight = { L: 0, R: 0 };
  private root: THREE.Object3D;
  constructor(root: THREE.Object3D) { this.root = root; const get = (n: string) => root.getObjectByName('Bip01_' + n)!, side = (s: string) => ({ upper: get(s + '_UpperArm'), fore: get(s + '_Forearm'), hand: get(s + '_Hand'), finger: get(s + '_Finger2') }); this.bones = { L: side('L'), R: side('R') }; }
  get layers() { return (['L', 'R'] as const).flatMap(s => [this.bones[s].upper, this.bones[s].fore]); }
  /** seconds 給 0＝馬上到位（讀檔、換場） */
  update(reach: Reach | undefined, seconds: number) {
    for (const s of ['L', 'R'] as const) {
      const to = reach?.[s], goal = to ? 1 : 0; this.weight[s] = seconds ? this.weight[s] + (goal - this.weight[s]) * Math.min(1, seconds * 7) : goal; if (this.weight[s] < 0.01) continue;
      if (to) this.last[s].set(...to); const { upper, fore, hand } = this.bones[s], keep = [upper.quaternion.clone(), fore.quaternion.clone()]; this.root.updateWorldMatrix(true, true);
      const S = upper.getWorldPosition(new V()), E = fore.getWorldPosition(new V()), W = hand.getWorldPosition(new V()), T = this.root.localToWorld(this.last[s].clone()), a = S.distanceTo(E), b = E.distanceTo(W);
      const line = T.clone().sub(S), d = Math.min(line.length(), a + b - 0.005); line.normalize(); T.copy(S).addScaledVector(line, d);
      const out = new V(s === 'L' ? 0.55 : -0.55, -1, -0.25).applyQuaternion(this.root.quaternion); out.addScaledVector(line, -out.dot(line)).normalize(); const cos = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), elbow = S.clone().addScaledVector(line, a * cos).addScaledVector(out, a * Math.sqrt(1 - cos * cos));
      turn(upper, E.sub(S), elbow.clone().sub(S)); const e = fore.getWorldPosition(new V()); turn(fore, hand.getWorldPosition(new V()).sub(e), T.sub(e));
      upper.quaternion.copy(keep[0].slerp(upper.quaternion, this.weight[s])); fore.quaternion.copy(keep[1].slerp(fore.quaternion, this.weight[s]));
    }
    this.root.updateWorldMatrix(true, true);
  }
  private last = { L: new V(), R: new V() };
  points() { const at = (o: THREE.Object3D) => o.getWorldPosition(new V()), { L, R } = this.bones; return { wrists: { L: at(L.hand), R: at(R.hand) }, palms: { L: at(L.hand).lerp(at(L.finger), 0.85), R: at(R.hand).lerp(at(R.finger), 0.85) } }; }
}
function turn(bone: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3) { const q = new THREE.Quaternion().setFromUnitVectors(from.normalize(), to.normalize()), p = bone.parent!.getWorldQuaternion(new THREE.Quaternion()); bone.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); bone.updateWorldMatrix(false, true); }

// ── 法庭兩側的螢幕 ──
const INK = '#1d1c1a';
const page = (c: Pen, title: string) => { c.fillStyle = '#f3f0e8'; c.fillRect(0, 0, 1024, 576); c.fillStyle = '#2f3d57'; c.fillRect(0, 0, 1024, 92); text(c, title, 44, 48, 46, '#fff', { weight: 700 }); };
const message = (from: string, to: string, when: string, lines: string[]) => (c: Pen) => { page(c, `訊息　${from} → ${to}`); text(c, when, 512, 150, 38, '#6d675b', { align: 'center' }); c.fillStyle = '#d5e3d2'; c.beginPath(); c.roundRect(120, 196, 784, 90 + lines.length * 78, 34); c.fill(); lines.forEach((l, i) => text(c, l, 172, 282 + i * 78, 56, INK)); };
const table = (title: string, list: [string, string][]) => (c: Pen) => { page(c, title); list.forEach(([k, v], i) => { const y = 160 + i * 104; text(c, k, 60, y, 44, '#6d675b'); text(c, v, 330, y, 52, INK, { weight: 700 }); bar(c, 44, y + 50, 936, 2); }); };
const statement = (who: string, line: string) => (c: Pen) => { page(c, '警詢筆錄（節本）'); text(c, `受詢問人：${who}`, 60, 154, 46, INK, { weight: 700 }); for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) bar(c, 60, 226 + i * 56, 900 - (i % 2) * 240, 14); c.fillStyle = '#f3dfa3'; c.fillRect(44, 316, 936, 92); text(c, line, 60, 363, 50, INK, { weight: 700 }); };
function alley(c: Pen, x: number, out: boolean, time: string) {
  c.save(); c.beginPath(); c.rect(x, 0, 504, 576); c.clip(); c.fillStyle = '#1b222b'; c.fillRect(x, 0, 504, 576);
  c.fillStyle = '#2a333e'; c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 190, 190); c.lineTo(x + 190, 330); c.lineTo(x, 520); c.fill(); c.fillStyle = '#242c36'; c.beginPath(); c.moveTo(x + 504, 20); c.lineTo(x + 330, 180); c.lineTo(x + 330, 330); c.lineTo(x + 504, 500); c.fill();
  c.fillStyle = '#39434e'; c.beginPath(); c.moveTo(x + 190, 330); c.lineTo(x + 330, 330); c.lineTo(x + 540, 576); c.lineTo(x - 40, 576); c.fill(); for (const [a, b, w, h] of [[24, 150, 58, 150], [106, 214, 40, 96], [420, 150, 52, 120]]) { c.fillStyle = '#141a21'; c.fillRect(x + a, b, w, h); }
  const lamp = c.createRadialGradient(x + 214, 150, 4, x + 214, 150, 190); lamp.addColorStop(0, '#f2e6b8cc'); lamp.addColorStop(1, '#f2e6b800'); c.fillStyle = lamp; c.fillRect(x, 0, 504, 576);
  c.fillStyle = '#0d1116'; c.beginPath(); c.roundRect(x + 152, 330, 212, 118, 22); c.fill(); c.beginPath(); c.moveTo(x + 178, 336); c.lineTo(x + 204, 268); c.lineTo(x + 312, 268); c.lineTo(x + 338, 336); c.fill(); c.fillStyle = '#26313c'; c.beginPath(); c.moveTo(x + 194, 330); c.lineTo(x + 214, 280); c.lineTo(x + 302, 280); c.lineTo(x + 322, 330); c.fill(); c.fillStyle = '#0d1116'; for (const a of [168, 312]) c.fillRect(x + a, 436, 36, 34);
  for (const a of [180, 336]) { const r = out ? 40 : 86, q = c.createRadialGradient(x + a, 374, 2, x + a, 374, r); q.addColorStop(0, out ? '#ff5a48' : '#fffbe6'); q.addColorStop(0.25, out ? '#d8372a99' : '#fff3bfaa'); q.addColorStop(1, '#00000000'); c.fillStyle = q; c.fillRect(x + a - r, 374 - r, r * 2, r * 2); }
  c.fillStyle = '#000000aa'; c.fillRect(x, 0, 504, 74); text(c, time, x + 24, 38, 50, '#fff', { weight: 700 }); text(c, out ? '離開' : '進入', x + 480, 38, 42, '#e8cf8a', { align: 'right', weight: 700 }); c.fillStyle = '#ffffff08'; for (let y = 0; y < 576; y += 6) c.fillRect(x, y, 504, 2); c.restore();
}
const PICTURES: Record<PictureId, (c: Pen) => void> = {
  cctv: c => { c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 576); alley(c, 0, false, '21:52'); alley(c, 520, true, '22:41'); text(c, '巷口監視器　2026/10/16', 512, 545, 34, '#fff', { align: 'center' }); },
  plan: c => {
    page(c, '現場勘察報告：印刷廠'); c.strokeStyle = INK; c.lineWidth = 9; c.strokeRect(230, 150, 560, 250); c.fillStyle = '#f3f0e8'; c.fillRect(300, 390, 110, 20); c.fillRect(620, 140, 90, 20); c.lineWidth = 4;
    for (const [x, y, w, h] of [[270, 185, 150, 70], [460, 185, 110, 70], [270, 290, 150, 70]]) { c.strokeStyle = '#8b8577'; c.strokeRect(x, y, w, h); text(c, '機台', x + w / 2, y + h / 2, 32, '#6d675b', { align: 'center' }); } c.fillStyle = '#d9d3c4'; c.fillRect(690, 290, 70, 70); text(c, '保險箱', 612, 326, 34, INK, { align: 'center' });
    text(c, '正門　沒有破壞', 355, 446, 38, INK, { align: 'center', weight: 700 }); text(c, '後門　鎖壞了', 850, 126, 38, '#b3372c', { align: 'center', weight: 700 }); c.strokeStyle = '#b3372c'; c.lineWidth = 5; c.beginPath(); c.arc(665, 150, 38, 0, PI * 2); c.stroke(); text(c, '後巷', 120, 126, 34, '#6d675b', { align: 'center' });
  },
  injury: c => {
    page(c, '解剖鑑定報告：受傷的位置'); const man = (x: number, name: string, where: string, marks: [number, number][]) => { c.strokeStyle = '#8b8577'; c.fillStyle = '#e4ded0'; c.lineWidth = 4; c.beginPath(); c.arc(x, 172, 40, 0, PI * 2); c.fill(); c.stroke(); c.beginPath(); c.roundRect(x - 56, 222, 112, 164, 30); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s > 0 ? x + 66 : x - 96, 232, 30, 146, 14); c.fill(); c.stroke(); } for (const [a, b] of marks) { c.strokeStyle = '#b3372c'; c.lineWidth = 6; c.beginPath(); c.arc(x + a, b, 17, 0, PI * 2); c.stroke(); } text(c, name, x, 430, 44, INK, { align: 'center', weight: 700 }); text(c, where, x, 486, 36, '#6d675b', { align: 'center' }); };
    man(290, '羅永峻', '頭部三處、左前臂', [[-18, 154], [14, 148], [2, 186], [81, 330]]); man(740, '何素雲', '頭部一處', [[8, 154]]);
  },
  talk: message('沈柏舟', '羅永峻', '2026/10/16　16:08', ['今天晚上一定要講清楚，', '不然大家都不好過']), hush: message('沈柏舟', '阮氏秋', '2026/10/17　09:12', ['警察問你就說', '你沒聽到我們吵架']), threat: message('高啟仁', '羅永峻', '2026/10/15　21:20', ['十六號再不還，別怪我']),
  policy: table('合夥人互保保單', [['投保', '2026 年 7 月'], ['保額', '1,500 萬元'], ['受益人', '公司'], ['提議人', '羅永峻']]), receipt: table('五金行購買紀錄', [['日期', '2026/10/14　15:12'], ['買受人', '公司統一編號'], ['品項', '棉質手套　一打'], ['', '塑膠帆布、麻繩']]),
  calls: c => { page(c, '10 月 16 日晚上'); const x = (m: number) => 80 + m * 9.6; c.lineWidth = 4; c.strokeStyle = '#8b8577'; c.beginPath(); c.moveTo(70, 470); c.lineTo(954, 470); c.stroke(); for (const [m, t] of [[0, '21:45'], [30, '22:15'], [60, '22:45'], [85, '23:10']] as const) { bar(c, x(m) - 2, 460, 4, 20, INK); text(c, t, x(m), 512, 36, '#6d675b', { align: 'center' }); } c.fillStyle = '#5b7f9e'; c.fillRect(x(10), 160, x(27) - x(10), 58); text(c, '被告和太太通話　21:55～22:12', x(27) + 20, 190, 38, INK, { weight: 700 }); c.fillStyle = '#b3372c'; c.beginPath(); c.arc(x(17), 290, 20, 0, PI * 2); c.fill(); text(c, '高啟仁的機車經過後巷　22:02', x(17) + 40, 290, 38, INK, { weight: 700 }); c.fillStyle = '#c08a2e'; c.beginPath(); c.arc(x(65), 390, 20, 0, PI * 2); c.fill(); text(c, '高啟仁打給羅永峻，沒人接　22:50', x(65) - 40, 390, 38, INK, { weight: 700, align: 'right' }); },
  video: c => { c.fillStyle = '#c9d6d8'; c.fillRect(0, 0, 1024, 576); c.fillStyle = '#e8eeee'; c.fillRect(60, 50, 330, 260); c.fillStyle = '#aebfc2'; c.fillRect(222, 50, 8, 260); c.fillStyle = '#f4f5f2'; c.beginPath(); c.ellipse(560, 300, 230, 150, 0, 0, PI * 2); c.fill();
    c.fillStyle = '#26221f'; c.beginPath(); c.ellipse(560, 232, 88, 104, 0, 0, PI * 2); c.fill(); c.fillRect(474, 232, 172, 110); c.fillStyle = '#d3a585'; c.fillRect(532, 300, 56, 70); c.beginPath(); c.ellipse(560, 246, 62, 78, 0, 0, PI * 2); c.fill(); c.fillStyle = '#26221f'; c.beginPath(); c.ellipse(560, 186, 66, 34, 0, 0, PI * 2); c.fill(); for (const x of [536, 584]) { c.beginPath(); c.ellipse(x, 246, 6, 5, 0, 0, PI * 2); c.fill(); } c.strokeStyle = '#8d5a4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(544, 290); c.lineTo(576, 290); c.stroke();
    c.fillStyle = '#9db8c4'; c.beginPath(); c.moveTo(400, 480); c.quadraticCurveTo(430, 350, 560, 350); c.quadraticCurveTo(690, 350, 720, 480); c.fill(); c.fillStyle = '#f7f8f6'; c.fillRect(250, 430, 640, 80); c.fillStyle = '#26324a'; c.fillRect(0, 500, 1024, 76); text(c, '視訊訊問　證人　阮氏秋', 40, 538, 40, '#fff', { weight: 700 }); c.fillStyle = '#b3372c'; c.beginPath(); c.arc(964, 538, 12, 0, PI * 2); c.fill(); },
  openP: table('檢察官　開審陳述', [['要證明', '殺人罪，兩罪'], ['第一', '他為什麼這樣做'], ['第二', '那天晚上他在哪裡']]),
  openD: table('辯護人　開審陳述', [['不爭執', '到過工廠、拿走帳冊'], ['爭執', '人不是他打死的'], ['請想想', '證據夠不夠？']]),
  issues: table('爭點整理', [['有爭執', '被告有沒有動手'], ['有爭執', '有沒有殺人的意思'], ['沒有爭執', '那天晚上到過工廠'], ['沒有爭執', '拿走了帳冊']]),
  flow: table('評議的順序', [['一', '說明原則'], ['二', '有沒有罪'], ['三', '判多重'], ['四', '宣示判決']]),
  terms: table('殺人罪可以判多重', [['最重', '死刑'], ['其次', '無期徒刑'], ['再其次', '十年到十五年'], ['兩罪合併', '最長三十年']]),
  schedule: table('審理計畫', [['6/8（二）', '開審陳述、書證物證'], ['6/9（三）', '證人'], ['6/10（四）', '鑑定人、訊問被告'], ['6/11（五）', '辯論、評議']]),
  statementShen: statement('沈柏舟', '我跟他吵起來，後來我有動手。'), statementCai: statement('蔡萬壽', '指認被告沈柏舟。'),
};
/** 牆上的螢幕前面各貼一片。畫面 1.6 × 0.9。places 是這個場景的螢幕：位置、轉向；法庭和羈押審查庭用預設，P8 的場景用 rooms-citizen.ts 的 SCREENS */
export function screens(places: readonly (readonly [number, number, number, number])[] = [[-5.39, 2.1, -4.1, PI / 2], [5.39, 2.1, -4.1, -PI / 2]]) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ toneMapped: false }); for (const [x, y, z, turn] of places) part(g, new THREE.PlaneGeometry(1.6, 0.9), m, x, y, z, 0, turn); g.visible = false;
  return { group: g, show(id?: PictureId) { m.map?.dispose(); m.map = id ? canvas(1024, 576, PICTURES[id]) : null; m.needsUpdate = true; g.visible = !!id; } };
}
/** 拿走的時候釋放。共用的材質（M）留著 */
export function free(o: THREE.Object3D) { const keep = new Set<THREE.Material>(Object.values(M)); o.removeFromParent(); o.traverse(n => { if (n instanceof THREE.Mesh) { n.geometry.dispose(); for (const m of [n.material].flat()) if (!keep.has(m)) { m.map?.dispose(); m.dispose(); } } }); }
/** 整個 3D 收掉時，把共用材質佔的顯示記憶體也放掉；之後還能再用 */
export const sweep = () => { for (const m of Object.values(M)) m.dispose(); };
