// 第一章的兩個場景：羈押審查庭、法官辦公室（docs/SCENES.md S3）。家具來自 docs/samples/rooms.ts，尺寸不要改。
import * as THREE from 'three';
import type { SceneId } from '../engine/types.ts';
import { assembly } from './assembly.ts';
import { Builder } from './builder.ts';
import * as F from './furniture.ts';
import { flagStand, seal } from './emblems.ts';
import { plate, sign } from './labels.ts';
import type { Vec3 } from './layout.ts';
import type { MaterialSet } from './materials.ts';
import * as citizen from './rooms-citizen.ts';
import * as inv from './rooms-inv.ts';
import * as own from './rooms-life.ts';

/** 範例檔用的家具名稱對到法庭現有的函式 */
const k = {
  door: F.door, chair: F.chair, desk: F.desk, stand: F.podium, plate, seatPlate: sign, monitor: F.monitor, benchScreen: F.lowMonitor,
  mic: F.microphone, panel: F.panelled, shadow: F.contact, seal, flag: flagStand,
};

export type Parts = typeof k;

export interface Room {
  group: THREE.Group;
  /** 玩家就在法檯後面時，藏起自己的椅子、螢幕和名牌 */
  hideJudge: (hidden: boolean) => void;
  /** 掛鐘照日期裡的時刻走；沒寫時刻就指 9:30 */
  setClock: (date: string) => void;
  /** 法槌抬多高，0～1。桌上有法槌的場景才有 */
  liftGavel?: (k: number) => void;
  dispose: () => void;
}
/** 玩家不在畫面裡的場景，眼睛在哪裡 */
export const EYES: Partial<Record<SceneId, Vec3>> = { detentionCourt: [0, 1.7, -7.88], office: [0, 1.45, -1.5], selection: [...citizen.EYES.selection], briefing: [...citizen.EYES.briefing], plant: [...inv.PLANT_EYES], inquiry: [...inv.INQUIRY_EYES], inquiryWitness: [...inv.INQUIRY_EYES], inquiryDefense: [...inv.DEFENSE_EYES], station: [...inv.STATION_EYES], prison: [...inv.STATION_EYES], chamber: [...inv.CHAMBER_EYES], jailVisit: [...inv.STATION_EYES], shop: [0, 1.6, -0.9], works: [...inv.PLANT_EYES], worksAfter: [...inv.PLANT_EYES], car: [...own.CAR_EYES], hotel: [...own.HOTEL_EYES], stationSuspect: [...inv.STATION_EYES], inquirySuspect: [...own.SUSPECT_EYES], holding: [...own.HOLDING_EYES], intake: [...own.INTAKE_EYES], cell: [...own.CELL_EYES], jailMeet: [...inv.STATION_EYES], visitRoom: [...own.VISIT_EYES], prisonMeet: [...inv.STATION_EYES], clerkRoom: [0, 1.45, -1.5], flower: [0, 1.6, -0.9], myRoom: [0, 1.2, -0.9] };
export const DESK_LAMP: Vec3 = [0.72, 1.3, -0.35];

/** 時針、分針要轉的弧度 */
export function clockAngles(date: string): [number, number] {
  const [h, m] = (date.split(' ')[1] ?? '9:30').split(':').map(Number) as [number, number];
  return [-(h + m / 60) * (Math.PI / 6), -m * (Math.PI / 30)];
}

export function createDetentionCourt(materials: MaterialSet): Room {
  const { group, meshes, dispose } = assembly(materials);
  const make = (build: (b: Builder) => void) => { const b = new Builder(); build(b); return meshes(b); };
  const own = make(detentionJudge);
  const clock = new THREE.Group();
  clock.position.set(...CLOCK);
  clock.rotation.y = Math.PI;
  const hands = [make((b) => clockHand(b, true)), make((b) => clockHand(b, false))];
  clock.add(...hands);
  group.add(make(detentionCourt), own, clock);
  return {
    group, dispose,
    hideJudge(hidden) { own.visible = !hidden; },
    setClock(date) { clockAngles(date).forEach((a, i) => { hands[i]!.rotation.z = a; }); },
  };
}

/** 分局詢問室（P12a）、監獄（P10g）：牆上的掛鐘照劇本的時刻走 */
const clocked = (build: (b: Builder, p: Parts) => void, at: Readonly<Vec3>) => (materials: MaterialSet): Room => {
  const { group, meshes, dispose } = assembly(materials);
  const make = (build: (b: Builder) => void) => { const b = new Builder(); build(b); return meshes(b); };
  const clock = new THREE.Group(), hands = [make((b) => clockHand(b, true)), make((b) => clockHand(b, false))];
  clock.position.set(...at); clock.rotation.y = Math.PI; clock.add(...hands);
  group.add(make((b) => build(b, k)), clock);
  return { group, dispose, hideJudge() {}, setClock(date) { clockAngles(date).forEach((a, i) => { hands[i]!.rotation.z = a; }); } };
};

export function createOffice(materials: MaterialSet): Room {
  const { group, meshes, dispose } = assembly(materials);
  const b = new Builder();
  office(b);
  group.add(meshes(b));
  return { group, dispose, hideJudge() {}, setClock() {} };
}

/** 國民法官路線的三個場景（P8a）。own 是審判長自己的椅子、螢幕、名牌 */
const plain = (build: (b: Builder, p: Parts) => void, own?: (b: Builder, p: Parts) => void, gavel?: { build: (b: Builder) => void; at: Readonly<Vec3> }) => (materials: MaterialSet): Room => {
  const { group, meshes, dispose } = assembly(materials);
  const make = (f: (b: Builder, p: Parts) => void) => { const b = new Builder(); f(b, k); return meshes(b); };
  const chief = own && make(own);
  group.add(make(build), ...(chief ? [chief] : []));
  const hammer = chief && gavel && make(gavel.build);
  if (hammer) { hammer.position.set(...gavel.at); chief.add(hammer); }
  return { group, dispose, hideJudge(hidden) { if (chief) chief.visible = !hidden; }, setClock() {}, ...(hammer && { liftGavel(k: number) { hammer.rotation.x = -0.7 * k; } }) };
};
/** 刑事法庭以外的場景 */
export const ROOMS: Partial<Record<SceneId, (materials: MaterialSet) => Room>> = {
  detentionCourt: createDetentionCourt, office: createOffice,
  selection: plain(citizen.selection), courtCitizen: plain(citizen.courtCitizen, citizen.courtCitizenChief, { build: citizen.courtCitizenGavel, at: citizen.GAVEL_AT }), briefing: plain(citizen.briefing), plant: plain(inv.plant), inquiry: plain(inv.inquiry), inquiryWitness: plain(inv.inquiryWitness), inquiryDefense: plain(inv.inquiry), station: clocked(inv.station, inv.STATION_CLOCK), prison: clocked(inv.prison, inv.PRISON_CLOCK), chamber: plain(inv.chamber), jailVisit: plain(inv.jailVisit), shop: plain(own.shop), works: plain(own.works), worksAfter: plain(own.worksAfter), car: plain(own.car), hotel: plain(own.hotel),
  stationSuspect: clocked(inv.station, inv.STATION_CLOCK), inquirySuspect: plain(inv.inquiry), holding: plain(own.holding), intake: plain(own.intake), cell: plain(own.cell), jailMeet: plain(inv.jailVisit), visitRoom: plain(own.visitRoom), prisonMeet: clocked(inv.prison, inv.PRISON_CLOCK), clerkRoom: clocked(own.clerkRoom, own.CLERK_CLOCK), flower: plain(own.flower), myRoom: plain(own.myRoom),
};

const PI = Math.PI, TOP = 0.75;

/** 四面牆、天花板、地板、踢腳板、燈 */
function shell(b: Builder, r: { left: number; right: number; back: number; front: number; h: number }, floor: string, lamps: [number, number, number, number][]) {
  const w = r.right - r.left, d = r.front - r.back, cx = (r.right + r.left) / 2, cz = (r.front + r.back) / 2, h = r.h;
  b.plane(floor, w, d, cx, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, cx, h, cz, { x: PI / 2 });
  b.plane('wall', w, h, cx, h / 2, r.back); b.plane('wall', w, h, cx, h / 2, r.front, { y: PI });
  b.plane('wall', d, h, r.left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, r.right, h / 2, cz, { y: -PI / 2 });
  for (const k of [-1, 1]) { b.box('walnut', 0.03, 0.12, d, k * (r.right - 0.015), 0.06, cz); b.box('walnut', w, 0.12, 0.03, cx, 0.06, k > 0 ? r.front - 0.015 : r.back + 0.015); }
  for (const [x, z, lw, ld] of lamps) { b.box('lamp', lw, 0.03, ld, x, h - 0.012, z); b.box('metal', lw + 0.06, 0.02, ld + 0.06, x, h - 0.008, z); }
}

/** 羈押審查庭。座標沿用 S1，去掉旁聽區，只留一位法官 */
function detentionCourt(b: Builder) {
  const back = -10, front = 0.9;
  shell(b, { left: -5.5, right: 5.5, back, front, h: 3.6 }, 'floor', [-3.4, 0, 3.4].flatMap(x => [-8.2, -5, -1.8].map(z => [x, z, 1.5, 0.32] as [number, number, number, number])));
  for (const s of [-1, 1]) { b.box('oak', 0.03, 0.08, front - back, s * 5.485, 3.56, (front + back) / 2); b.box('oak', 11, 0.08, 0.03, 0, 3.56, s > 0 ? front - 0.015 : back + 0.015); }
  // 法檯後方的直條木牆
  b.box('walnut', 5.6, 3.2, 0.04, 0, 1.6, back + 0.03); for (let i = 0; i < 40; i++) b.box('oak', 0.09, 3.16, 0.045, -2.73 + i * 0.14, 1.6, back + 0.07); b.box('walnut', 5.7, 0.07, 0.14, 0, 3.23, back + 0.07);
  k.seal(b, 'court', 0, 2.4, back + 0.11, 0.3); for (const x of [-2.75, 2.03]) k.flag(b, x, 0, back + 0.22);
  // 門：法官、在押通道、對面牆的出入口
  b.at(4.85, 0, back + 0.01, 0, () => k.door(b, 0.9, 2.1, 1)); b.at(-5.49, 0, -5.5, PI / 2, () => k.door(b, 0.9, 2.1, 1)); b.at(3.4, 0, front - 0.01, PI, () => k.door(b, 0.9, 2.1, 1));
  for (const s of [-1, 1]) { b.box('black', 0.05, 0.96, 1.66, s * 5.43, 2.1, -4.1); b.box('screen', 0.012, 0.9, 1.6, s * 5.404, 2.1, -4.1); }
  // 法檯：平台寬 4.2，桌長 3.6
  b.box('walnut', 4.2, 0.4, 2.6, 0, 0.2, -8.3); k.shadow(b, 4.2, 2.6, 0, -8.3); for (const s of [-1, 1]) b.box('oak', 0.36, 0.2, 1.1, s * 2.28, 0.1, -8.7);
  b.at(0, 0.4, -7.3, 0, () => {
    b.box('oak', 3.6, 0.05, 0.75, 0, TOP - 0.025, 0); for (const s of [-1, 1]) b.box('walnut', 0.05, TOP - 0.05, 0.69, s * 1.76, (TOP - 0.05) / 2, 0);
    k.panel(b, 3.56, 1.06, -0.36, 0.335, 4); b.box('walnut', 3.62, 0.1, 0.05, 0, -0.35, 0.355);
  });
  k.mic(b, -0.19, -7.2, 1.15);
  // 書記官、檢察官、辯護人與被告、應訊台
  b.at(-0.7, 0, -5.65, 0, () => { k.desk(b, 1.7, 0.65); k.plate(b, '書記官', 0, TOP, 0.24); k.monitor(b, -0.52, 0.02, TOP, 0.35); });
  b.at(3.1, 0, -3.5, -PI / 2, () => { k.desk(b, 2.8, 0.7); k.plate(b, '檢察官', -1.01, TOP, 0.18, -0.75); k.mic(b, -0.35, 0.1); k.monitor(b, 0.1, 0.02, TOP, -0.35); });
  b.at(-3.1, 0, -3.5, PI / 2, () => { k.desk(b, 2.8, 0.7); k.plate(b, '辯護人', 1.01, TOP, 0.18, 0.75); k.plate(b, '被告', -0.99, TOP, 0.18, 0.75); k.mic(b, 0.35, 0.1); k.mic(b, -0.35, 0.1); k.monitor(b, 0, 0.02); });
  b.at(0, 0, -3.4, PI, () => { k.stand(b, 0.9, 0.4, 1.04); k.mic(b, 0.3, 0.08, 1.04); k.seatPlate(b, '應訊台', 0, 0.86, 0.188, 0, 0.44); });
  for (const [x, z, t] of [[-0.7, -6.2, 0], [3.65, -4.15, -PI / 2], [-3.65, -4.15, PI / 2], [-3.65, -2.85, PI / 2]]) b.at(x, 0, z, t, () => k.chair(b, false));
  // 掛鐘的鐘面，在法官對面的牆上。指針見 clockHand
  b.at(...CLOCK, PI, () => { b.cylinder('black', 0.24, 0.05, 0, 0, 0, { x: PI / 2 }); b.cylinder('plastic', 0.215, 0.02, 0, 0, 0.022, { x: PI / 2 }); for (let i = 0; i < 12; i++) { const t = i * PI / 6; b.box('black', 0.012, i % 3 ? 0.025 : 0.05, 0.004, Math.sin(t) * 0.18, Math.cos(t) * 0.18, 0.034, { z: -t }); } });
}
/** 法官自己的椅子、螢幕、名牌，另外成一組：bench 鏡位要藏起來，和法庭的審判長一樣 */
function detentionJudge(b: Builder) { k.benchScreen(b, 0.62, -7.42, 1.15, -0.3); k.plate(b, '法官', 0, 1.15, -7.02); b.at(0, 0.4, -7.88, 0, () => k.chair(b, true)); }
/** 掛鐘位置。指針兩根各成一組，放在這裡、rotation.y = π，再放進去轉 rotation.z：時針 −(時 + 分 / 60) × 30°，分針 −分 × 6° */
const CLOCK: [number, number, number] = [0, 2.45, 0.87];
const clockHand = (b: Builder, hour: boolean) => b.box('black', hour ? 0.018 : 0.012, hour ? 0.12 : 0.18, 0.004, 0, hour ? 0.045 : 0.075, 0.038);

/** 法官辦公室。玩家坐在書桌後面看出去，正面是 +Z。新材質：paper、pink、blue、shade（燈罩）、sky（窗外） */
function office(b: Builder) {
  const back = -2.2, front = 3;
  shell(b, { left: -2.7, right: 2.7, back, front, h: 2.8 }, 'oak', [[-1.2, 0.6, 0.3, 1.2], [1.2, 0.6, 0.3, 1.2]]);
  b.at(-1.55, 0, front - 0.01, PI, () => k.door(b, 0.9, 2.1, 1));
  // 書櫃和卷宗
  b.at(0.95, 0, front - 0.2, PI, () => {
    const W = 2.7, H = 2.15, D = 0.36; b.box('walnut', W, H, 0.02, 0, H / 2, -D / 2 + 0.01);
    for (let i = 0; i <= 3; i++) b.box('walnut', 0.03, H, D, (i / 3 - 0.5) * (W - 0.03), H / 2, 0); for (let i = 0; i <= 5; i++) b.box('walnut', W, 0.03, D, 0, 0.06 + i * (H - 0.09) / 5, 0);
    let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      let x = (c / 3 - 0.5) * W + 0.05; const end = ((c + 1) / 3 - 0.5) * W - 0.05, y = 0.075 + r * (H - 0.09) / 5;
      while (x < end - 0.06) { const t = 0.035 + random() * 0.04, h = 0.27 + random() * 0.05; if (random() < 0.86 && x + t < end) b.box(['paper', 'paper', 'pink', 'blue', 'leather'][Math.floor(random() * 5)]!, t - 0.004, h, 0.24, x + t / 2, y + h / 2, 0.03); x += t; }
    }
  });
  // 側牆的窗，百葉
  b.at(2.68, 1.55, 1.15, -PI / 2, () => { b.box('sky', 1.7, 1.3, 0.01, 0, 0, 0); for (const s of [-1, 1]) { b.box('oak', 0.06, 1.42, 0.06, s * 0.88, 0, 0.02); b.box('oak', 1.82, 0.06, 0.06, 0, s * 0.68, 0.02); } for (let i = 0; i < 16; i++) b.box('plastic', 1.68, 0.012, 0.05, 0, -0.6 + i * 0.08, 0.05, { x: 0.5 }); });
  // 書桌、椅子、螢幕（背面朝外）、檯燈、卷宗、筆筒、咖啡杯
  b.at(0, 0, -0.55, PI, () => k.desk(b, 1.9, 0.8)); b.at(0, 0, -1.2, 0, () => k.chair(b, true));
  b.at(-0.66, TOP, -0.62, PI - 0.5, () => { b.box('black', 0.2, 0.012, 0.15, 0, 0.006, 0); b.box('black', 0.04, 0.1, 0.02, 0, 0.05, -0.02); b.box('black', 0.46, 0.28, 0.022, 0, 0.2, -0.02); });
  b.at(0.72, TOP, -0.5, 0, () => { b.cylinder('metal', 0.09, 0.02, 0, 0.01, 0); b.cylinder('metal', 0.012, 0.36, 0, 0.19, 0); b.cylinder('shade', 0.15, 0.17, 0, 0.42, 0, {}, 0.09); });
  for (const [x, z, t, count] of [[0.36, -0.36, 0.12, 4], [0.06, -0.72, -0.05, 1]]) b.at(x, TOP, z, t, () => { for (let i = 0; i < count; i++) b.box(i % 3 === 2 ? 'pink' : 'paper', 0.23, 0.03, 0.31, i % 2 * 0.008, 0.016 + i * 0.031, i % 3 * 0.006); });
  b.at(-0.12, TOP, -0.4, 0.4, () => { b.cylinder('walnut', 0.04, 0.09, 0, 0.045, 0); for (let i = 0; i < 3; i++) b.cylinder('black', 0.005, 0.15, -0.012 + i * 0.012, 0.11, i % 2 * 0.012, { z: (i - 1) * 0.14 }); });
  b.at(0.13, TOP, -0.27, 0, () => { b.cylinder('plastic', 0.04, 0.09, 0, 0.045, 0); b.cylinder('black', 0.034, 0.004, 0, 0.0895, 0); b.box('plastic', 0.012, 0.05, 0.03, 0, 0.045, 0.05); });
  // 卷宗推車
  b.at(-2.2, 0, 1.45, 0.12, () => {
    for (const y of [0.25, 0.62]) { b.box('metal', 0.5, 0.025, 0.8, 0, y, 0); for (let i = 0; i < 5; i++) b.box(['paper', 'pink', 'paper', 'blue', 'paper'][i]!, 0.34, 0.27 - i % 2 * 0.02, 0.1, 0, y + 0.15, -0.3 + i * 0.13, { x: i === 4 ? 0.2 : 0.02 }); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { b.box('metal', 0.025, 0.85, 0.025, x * 0.24, 0.5, z * 0.39); b.cylinder('black', 0.04, 0.03, x * 0.24, 0.04, z * 0.39, { z: PI / 2 }); }
    b.box('metal', 0.5, 0.025, 0.025, 0, 0.92, 0.39); k.shadow(b, 0.5, 0.8);
  });
}
/** 辦公室的日夜。白天就是法庭的燈光；審查庭沒有窗戶，不分日夜 */
export const LIGHT = {
  day: { environment: 0.6, hemisphere: 1.2, sun: 0.5, sky: '#dfe9f2', shade: 0, lamp: '#fffaf0', deskLamp: 0 },
  /** 晚上的巷子，只剩路燈和工廠的窗（P13a） */
  street: { environment: 0.14, hemisphere: 0.32, sun: 0, sky: '#0a101b', shade: 1.6, lamp: '#ffe3ae', deskLamp: 0 },
  night: { environment: 0.32, hemisphere: 0.55, sun: 0, sky: '#0d1420', shade: 1.6, lamp: '#fff1d8', deskLamp: 2.2 },     // deskLamp：PointLight('#ffd6a0', 強度, 0, 2)，位置 (0.72, 1.3, −0.35)，不投影
};
