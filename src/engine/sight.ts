// 鏡位、位子和場景的關係（SCENES S3、S7）。內容檢查與走位都用這一份。
import type { CamId, SceneId, SeatId, SpotId } from './types.ts';

/** 直式也看得到哪些位子（SCENES S7「直式看得到誰」） */
export const SEES: Record<CamId, readonly SeatId[]> = {
  bench: ['witness', 'specialInterpreter'], judges: ['presiding', 'clerk'], gallery: [], defense: ['defender', 'defendant'],
  witness: ['witness'], testimony: ['witness', 'specialInterpreter'], prosecutor: ['prosecutor'], defender: ['defender'], defendant: ['defendant'],
  victim: ['participant'], clerk: ['clerk'], interpreter: ['interpreter'], judgeLeft: ['judgeLeft'], judgeRight: ['judgeRight'],
  presiding: ['presiding'], bailiff: ['bailiff'], audience: [],
  exhibit: [], screen: [], crowd: [], benchTop: [], deskTop: [],
  hall: [], hallTwo: ['hall2'], hallTen: ['hall10'], asked: ['asked'], askedTop: [], hallClerk: ['hallClerk'], hallProsecutor: ['hallProsecutor'], hallDefender: ['hallDefender'], hallJudgeB: ['hallJudgeB'],
  nine: [], nineLeft: ['citizen1', 'citizen3', 'citizen5'], nineRight: ['citizen2', 'citizen4', 'citizen6'], nineBench: [],
  meeting: [], meet1: ['meet1'], meet2: ['meet2'], meet3: ['meet3'], meet4: ['meet4'], meet5: ['meet5'], meetJudgeA: ['meetJudgeA'], meetJudgeB: ['meetJudgeB'], wall: [], meet6: ['meet6'], tableTop: [],
  chief: ['chief'], judgeA: ['judgeA'], judgeB: ['judgeB'], citizen1: ['citizen1'], citizen2: ['citizen2'], citizen3: ['citizen3'], citizen4: ['citizen4'], citizen5: ['citizen5'], citizen6: ['citizen6'],
  cProsecutor: ['cProsecutor'], cDefender: ['cDefender'], cDefendant: ['cDefendant'], cDefense: ['cDefender', 'cDefendant'], cVictim: ['cParticipant'], cScreen: [], cCrowd: [], cBenchTop: [],
  plant: [], plantLeft: ['plantLeft'], plantRight: ['plantRight'], plantDoor: [], plantSafe: [], plantTop: [],
  inqProsecutor: ['inqProsecutor'], station: [], stDefendant: ['stDefendant'], stPolice: ['stPolice'], stTop: [], stWall: [],
  prison: [], prInmate: ['prInmate'], prGuard: ['prGuard'], prDoor: [], prTop: [], prClock: [],
  jail: [], jvDefendant: ['jvDefendant'], jvDoor: ['jvDoor'], jvWindow: ['jvGuard'], jvTop: [],
  chamber: [], chInmate: ['chInmate'], chDoctor: ['chDoctor'], chGuard: ['chGuard'], chClerk: ['chClerk'], chMat: [], chShot: [],
  inquiry: [], inqDefendant: ['inqDefendant'], inqDefender: ['inqDefender'], inqClerk: ['inqClerk'], inqWall: [],
  shop: [], shCai: ['shCai'], shTop: [], works: [], wkLuo: ['wkLuo'], wkHe: ['wkHe'], wkRuan: ['wkRuan'], wkDoor: [], wkSafe: [], wkTop: [], car: [], carSeat: [], hotel: [], hoPolice: ['hoPolice'], hoDoor: [], hoTop: [], hoWindow: [],
  ssPolice: ['ssPolice'], ssLawyer: ['ssLawyer'], ssDoor: ['ssDoor'], isLawyer: ['inqDefender'], holding: [], hdBailiff: ['hdBailiff'], hdBench: [], intake: [], inGuard: ['inGuard'], inTop: [], inGate: [],
  cell: [], ceMate: ['ceMate'], ceGuard: ['ceGuard'], ceTop: [], ceWindow: [], jsSeat: ['jsSeat'], visitRoom: [], vwWife: ['vwWife'], vwTop: [], pmSeat: ['pmSeat'], chLamp: [],
  clerkRoom: [], crVisitor: ['crVisitor'], crTop: [], recView: [], recTop: [],
  flower: [], fsBoss: ['fsBoss'], fsTop: [], myRoom: [], myTop: [], myWindow: [], hlView: [], hlChief: ['hallChief'], mtView: [], mtChief: ['meetChief'], rvView: [], rvTop: [], c5View: [], c5Top: [],
  room: [], desk: ['deskLeft', 'deskRight'], deskLeft: ['deskLeft'], deskRight: ['deskRight'],
};

/** 看物件用的鏡位，不拍說話的人（P7b）；後面是一定要有東西的位置，任一個就可以 */
export const LOOKS: Partial<Record<CamId, readonly SpotId[]>> = { exhibit: ['exhibit'], benchTop: ['bench', 'slip'], deskTop: ['desk'], screen: [], crowd: [], askedTop: ['asked'], wall: [], cScreen: [], cCrowd: [], cBenchTop: ['bench', 'slip'], tableTop: ['table'], plantDoor: [], plantSafe: [], plantTop: ['work'], stTop: ['interview'], jvTop: ['interview'], stWall: [], prTop: ['interview'], prDoor: [], prClock: [], chMat: ['floor'], chShot: ['floor'], shTop: ['table'], wkTop: ['work'], wkDoor: [], wkSafe: [], carSeat: ['table'], hoDoor: [], hoTop: ['table'], hoWindow: [], hdBench: ['table'], inTop: ['table'], inGate: [], ceTop: ['table'], ceWindow: [], vwTop: ['table'], chLamp: [], crTop: ['desk'], recTop: [], fsTop: ['table'], myTop: ['desk'], myWindow: [], rvTop: ['seatR'], c5Top: ['seat5'] };
/** 拍螢幕的鏡位，螢幕一定要開著 */
export const SCREEN_CAMS: readonly CamId[] = ['screen', 'wall', 'cScreen'];

const OFFICE: readonly CamId[] = ['desk', 'deskLeft', 'deskRight', 'deskTop'];
// 國民法官路線（P8a、P8b）。位置在 src/scene/rooms-citizen.ts
const HALL: readonly CamId[] = ['hall', 'hallTwo', 'hallTen', 'asked', 'askedTop', 'hallClerk', 'hallProsecutor', 'hallDefender', 'hallJudgeB'];
const NINE: readonly CamId[] = ['nine', 'nineLeft', 'nineRight', 'nineBench', 'chief', 'judgeA', 'judgeB', 'citizen1', 'citizen2', 'citizen3', 'citizen4', 'citizen5', 'citizen6',
  'cProsecutor', 'cDefender', 'cDefendant', 'cDefense', 'cVictim', 'cScreen', 'cCrowd', 'cBenchTop'];
const MEET: readonly CamId[] = ['meeting', 'meet1', 'meet2', 'meet3', 'meet4', 'meet5', 'meetJudgeA', 'meetJudgeB', 'wall', 'meet6', 'tableTop'];
/** 檢察官線的印刷廠（P10a）。位置在 src/scene/rooms-inv.ts */
const PLANT: readonly CamId[] = ['plant', 'plantLeft', 'plantRight', 'plantDoor', 'plantSafe', 'plantTop'];
const INQUIRY: readonly CamId[] = ['inquiry', 'inqDefendant', 'inqDefender', 'inqClerk', 'inqWall', 'inqProsecutor'];
/** 分局詢問室（P12a，辯護人線）。位置在 src/scene/rooms-inv.ts */
/** 監獄（P10g，檢察官線）。位置在 src/scene/rooms-inv.ts */
const PRISON: readonly CamId[] = ['prison', 'prInmate', 'prGuard', 'prDoor', 'prTop', 'prClock'];
const CHAMBER: readonly CamId[] = ['chamber', 'chInmate', 'chDoctor', 'chGuard', 'chClerk', 'chMat', 'chShot', 'chLamp'];
/** 看守所的律師接見室（P12c，辯護人線）。位置在 src/scene/rooms-inv.ts */
const JAIL: readonly CamId[] = ['jail', 'jvDefendant', 'jvDoor', 'jvWindow', 'jvTop'];
const STATION: readonly CamId[] = ['station', 'stDefendant', 'stPolice', 'stTop', 'stWall'];
/** 被告線（P13a）。位置在 src/scene/rooms-life.ts */
const SHOP: readonly CamId[] = ['shop', 'shCai', 'shTop'], WORKS: readonly CamId[] = ['works', 'wkLuo', 'wkHe', 'wkRuan', 'wkDoor', 'wkSafe', 'wkTop'], CAR: readonly CamId[] = ['car', 'carSeat'], HOTEL: readonly CamId[] = ['hotel', 'hoPolice', 'hoDoor', 'hoTop', 'hoWindow'];
const count = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** 每個場景有哪些鏡位和位子。還沒做的場景不列 */
export const PLACES: Partial<Record<SceneId, { cams: readonly CamId[]; seats: readonly SeatId[] }>> = {
  court: {
    cams: (Object.keys(SEES) as CamId[]).filter((c) => ![...OFFICE, ...HALL, ...NINE, ...MEET, ...PLANT, ...INQUIRY, ...STATION, ...JAIL, ...PRISON, ...CHAMBER, ...SHOP, ...WORKS, ...CAR, ...HOTEL, 'room', 'clerkRoom', 'crVisitor', 'crTop', 'flower', 'fsBoss', 'fsTop', 'myRoom', 'myTop', 'myWindow', 'hlView', 'hlChief', 'mtView', 'mtChief', 'rvView', 'rvTop', 'c5View', 'c5Top'].includes(c)),
    seats: ['presiding', 'judgeLeft', 'judgeRight', 'clerk', 'interpreter', 'prosecutor', 'participant', 'companion', 'defender', 'defendant', 'witness', 'specialInterpreter', 'waiting', 'bailiff', 'guest7'],
  },
  detentionCourt: { cams: ['room', 'screen', 'bench', 'defense', 'prosecutor', 'defender', 'defendant', 'clerk', 'bailiff', 'presiding'], seats: ['presiding', 'clerk', 'prosecutor', 'defender', 'defendant', 'bailiff'] },
  office: { cams: OFFICE, seats: ['deskLeft', 'deskRight'] },
  selection: { cams: [...HALL, 'hlView', 'hlChief'], seats: ['hallChief', 'hallJudgeA', 'hallJudgeB', 'hallClerk', 'hallProsecutor', 'hallDefender', 'asked', ...count(15).map((i): SeatId => `hall${i}`)] },
  courtCitizen: {
    cams: [...NINE, 'clerk', 'interpreter', 'witness', 'testimony', 'exhibit', 'recView', 'recTop', 'rvView', 'rvTop', 'c5View', 'c5Top'],
    seats: ['chief', 'judgeA', 'judgeB', ...count(6).map((i): SeatId => `citizen${i}`), 'reserve1', 'reserve2', 'cProsecutor', 'cParticipant', 'cCompanion', 'cDefender', 'cDefendant', 'cBailiff', 'clerk', 'interpreter', 'witness', 'specialInterpreter', ...count(6).map((i): SeatId => `guest${i}`)],
  },
  plant: { cams: PLANT, seats: ['plantLeft', 'plantRight'] },
  inquiryWitness: { cams: ['inquiry', 'inqDefendant', 'inqClerk', 'inqWall'], seats: ['inqClerk', 'inqDefendant', 'inqBailiff'] },
  chamber: { cams: CHAMBER, seats: ['chInmate', 'chDoctor', 'chGuard', 'chClerk'] },
  prison: { cams: PRISON, seats: ['prInmate', 'prGuard'] },
  shop: { cams: SHOP, seats: ['shCai'] }, works: { cams: WORKS, seats: ['wkLuo', 'wkHe', 'wkRuan'] }, worksAfter: { cams: ['works', 'wkDoor', 'wkSafe', 'wkTop'], seats: [] }, car: { cams: CAR, seats: [] }, hotel: { cams: HOTEL, seats: ['hoPolice'] },
  stationSuspect: { cams: ['station', 'ssPolice', 'ssLawyer', 'ssDoor', 'stTop', 'stWall'], seats: ['ssPolice', 'ssLawyer', 'ssDoor'] }, inquirySuspect: { cams: ['inqWall', 'inqProsecutor', 'inqClerk', 'isLawyer'], seats: ['inqProsecutor', 'inqClerk', 'inqDefender', 'inqBailiff'] },
  flower: { cams: ['flower', 'fsBoss', 'fsTop'], seats: ['fsBoss'] }, myRoom: { cams: ['myRoom', 'myTop', 'myWindow'], seats: [] },
  clerkRoom: { cams: ['clerkRoom', 'crVisitor', 'crTop'], seats: ['crVisitor'] },
  prisonMeet: { cams: ['prison', 'pmSeat', 'prGuard', 'prDoor', 'prTop', 'prClock'], seats: ['pmSeat', 'prGuard'] },
  cell: { cams: ['cell', 'ceMate', 'ceGuard', 'ceTop', 'ceWindow'], seats: ['ceMate', 'ceGuard'] }, jailMeet: { cams: ['jail', 'jsSeat', 'jvWindow', 'jvTop'], seats: ['jsSeat', 'jvGuard'] }, visitRoom: { cams: ['visitRoom', 'vwWife', 'vwTop'], seats: ['vwWife'] },
  holding: { cams: ['holding', 'hdBailiff', 'hdBench'], seats: ['hdBailiff'] }, intake: { cams: ['intake', 'inGuard', 'inTop', 'inGate'], seats: ['inGuard'] },
  jailVisit: { cams: JAIL, seats: ['jvDefendant', 'jvDoor', 'jvGuard'] },
  station: { cams: STATION, seats: ['stDefendant', 'stPolice'] },
  inquiryDefense: { cams: ['inquiry', 'inqDefendant', 'inqClerk', 'inqWall', 'inqProsecutor'], seats: ['inqClerk', 'inqDefendant', 'inqProsecutor', 'inqBailiff'] },
  inquiry: { cams: INQUIRY.filter((c) => c !== 'inqProsecutor'), seats: ['inqClerk', 'inqDefendant', 'inqDefender', 'inqBailiff'] },
  briefing: { cams: [...MEET, 'mtView', 'mtChief'], seats: ['meetChief', ...count(8).map((i): SeatId => `meet${i}`), 'meetJudgeA', 'meetJudgeB'] },
};
