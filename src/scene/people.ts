// 法庭上的人：載入、就位、視線、起立坐下、進場離場。誰坐哪裡由外面決定。
import * as THREE from 'three';
import { CAST } from '../content/cast.ts';
import { homePosture, type Posture } from '../engine/state.ts';
import { Actor, type Mood, type Seat as SeatKind } from './actor.ts';
import { GALLERY_SEATS, ROUTES, seatOf, type SeatId, type Vec3 } from './layout.ts';
import type { AnimId, DoorId, HeldId } from '../engine/types.ts';
import { free, held, hood, type Held } from './props.ts';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { animPrefix, disposeModel, loadAvatar, loadClip, type Quality } from './models.ts';

interface Spot { at: Vec3; turn: number; kind: SeatKind; seat?: SeatId }
/** 面前有沒有桌子，坐姿不一樣。沒有位子的是旁聽人 */
export const kindOf = (seat: SeatId | undefined): SeatKind => (!seat || /^(waiting|asked|hall\d+|guest\d+)$/.test(seat) ? 'chair' : 'table');
const seatSpot = (seat: SeatId): Spot => ({ at: seatOf(seat).at, turn: seatOf(seat).turn, kind: kindOf(seat), seat });
/** 旁聽人固定坐在自己的位子 */
export function gallerySpot(id: string): Spot | undefined {
  const s = GALLERY_SEATS[Number(/^citizen_(\d)$/.exec(id)?.[1]) - 1];
  return s && { at: [s[0], 0, s[1]], turn: Math.PI, kind: 'chair' };
}

/** Actor 會用到的動作 */
const TABLE = ['sit_table_idle_neutral_01', 'sit_table_idle_look_around', 'sit_table_gestic_thoughtful'];
const CHAIR = ['sit_chair_idle_neutral_01', 'sit_chair_idle_look_around', 'sit_chair_gestic_thoughtful'];
const COMMON = ['sit_stand_up_chair_01', 'sit_down_chair_01', 'idle_neutral_01', 'walk_neutral', 'documents_idle',
  'gestic_talk_neutral_01', 'gestic_talk_neutral_02', 'gestic_talk_nervous_01', 'gestic_talk_sad_01', 'gestic_listen_accept_01', 'gestic_listen_deny_01'];
/** 開場就要的動作先載，其他的隨後補齊 */
export function clipNames(sex: 'm' | 'f', kinds: Iterable<SeatKind>): string[] {
  const out = [...COMMON];
  for (const k of new Set(kinds)) {
    out.push(...(k === 'table' ? TABLE : CHAIR));
    if (sex === 'm') out.push(`sit_${k}_idle_nervous_01`);
  }
  return out;
}

interface Trip { door: DoorId; out: boolean; from: number; order: number; points: THREE.Vector3[]; begun: boolean; rush: boolean }
interface Person {
  id: string; actor: Actor; hidden: boolean; lag: number;
  /** 不在場時是 undefined；離場的人走出去之前還留著 */
  spot: Spot | undefined;
  /** 應該要坐還是站；走到位子才會照做 */
  posture: Posture;
  feeling: Mood;
  trip: Trip | undefined;
  /** 等一下要換姿勢的時間 */
  due: number | undefined;
  /** 最低畫質時，旁聽人換姿勢的動作做到這個時間才停 */
  awake: number;
  /** 手上的東西 */
  thing: { id: HeldId; held: Held } | undefined;
  /** 旁聽人拿起或收起東西後，到這個時間以前每格都更新 */
  brisk: number;
}
export interface Casting { id: string; kinds: SeatKind[] }

const GALLERY_STEP = 0.1; // 旁聽人每秒更新 10 次
/** 起立、坐下的動作最多要幾秒 */
const CHANGE = 3;
const GAZE_STEP = 0.25;
const RUSH = 2.5;
/** 兩個人一起走時錯開的秒數 */
const GAP = 0.9;

export class People {
  readonly group = new THREE.Group();
  private readonly persons = new Map<string, Person>();
  private readonly shadows: THREE.InstancedMesh;
  private now = 0;
  private trips = 0;
  private gazeAt = 0;
  private speaker: { id: string; until: number } | undefined;
  private closed = false;
  /** 玩家不在畫面裡時，眼睛的位置（ENGINE G8 第 12 點） */
  eyes: THREE.Vector3 | undefined;
  /** 活動門開的程度，0～1 */
  gate = 0;

  constructor() {
    const material = new THREE.MeshBasicMaterial({ map: softCircle(), transparent: true, depthWrite: false, toneMapped: false });
    this.shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.85, 0.85).rotateX(-Math.PI / 2), material, 32);
    this.shadows.count = 0;
    this.shadows.frustumCulled = false;
    this.group.add(this.shadows);
  }

  /** 全部載入後才算完成；載好先藏著，要用 put、enter 或 arrange 才會出現。回傳成功的人數 */
  async load(list: Casting[], quality: Quality, onProgress: (done: number, total: number) => void): Promise<number> {
    let done = 0;
    let ok = 0;
    const kinds = { m: new Set<SeatKind>(), f: new Set<SeatKind>() };
    const sexOf = (id: string) => (animPrefix(id) === 'f_' ? 'f' : 'm');
    for (const p of list) for (const k of p.kinds) kinds[sexOf(p.id)].add(k);
    const clips = new Map<string, THREE.AnimationClip>();
    const ready = Promise.all((['m', 'f'] as const).flatMap((sex) => (kinds[sex].size ? clipNames(sex, kinds[sex]) : []).map(async (name) => {
      clips.set(`${sex}_${name}`, await loadClip(`${sex}_${name}`));
    })));
    await Promise.all(list.map(async ({ id }) => {
      try {
        const member = CAST.find((c) => c.id === id)!;
        const [root] = await Promise.all([loadAvatar(member, quality), ready]);
        if (this.closed) return disposeModel(root);
        const sex = sexOf(id);
        const actor = new Actor(root, sex, (name) => {
          const clip = clips.get(`${sex}_${name}`);
          if (!clip) throw new Error(`沒有載入動作 ${sex}_${name}`);
          return clip;
        });
        root.visible = false;
        this.persons.set(id, { id, actor, hidden: false, lag: Math.random() * GALLERY_STEP, spot: undefined, posture: 'sit', feeling: 'neutral', trip: undefined, due: undefined, awake: 0, thing: undefined, brisk: 0 });
        this.group.add(root);
        ok++;
      } catch (e) {
        console.error(id, e);
      }
      onProgress(++done, list.length);
    }));
    return ok;
  }

  get(id: string): Actor | undefined { return this.persons.get(id)?.actor; }
  /** 某個位子上的人，包含正走過來的，不含正要離開的 */
  occupant(seat: SeatId): string | undefined {
    for (const p of this.persons.values()) if (p.spot?.seat === seat && !p.trip?.out) return p.id;
    return undefined;
  }
  hide(id: string, hidden: boolean) { const p = this.persons.get(id); if (p) p.hidden = hidden; }
  faceAt(seat: SeatId): Vec3 | undefined {
    const id = this.occupant(seat);
    return id ? this.get(id)?.face().toArray() as Vec3 | undefined : undefined;
  }

  /** 直接出現在位子上，不走路。旁聽人不必給位子 */
  put(id: string, seat?: SeatId, posture: Posture = homePosture(seat)) {
    const p = this.persons.get(id);
    if (!p) return;
    p.spot = seat ? seatSpot(seat) : gallerySpot(id);
    p.posture = posture;
    p.trip = undefined;
    this.settle(p);
  }
  remove(id: string) {
    const p = this.persons.get(id);
    if (!p) return;
    p.spot = p.trip = undefined;
    this.settle(p);
  }
  /** 從門走進來，到位子後坐下或站好。沒有路線就直接出現 */
  enter(id: string, door: DoorId, seat: SeatId) {
    const p = this.persons.get(id);
    if (!p) return;
    this.put(id, seat);
    const route = ROUTES[door][seat]?.map(([x, z]) => new THREE.Vector3(x, seatOf(seat).at[1], z));
    if (!route) return;
    const [first, ...points] = route as [THREE.Vector3, ...THREE.Vector3[]];
    p.actor.root.position.copy(first);
    p.actor.root.rotation.y = Math.atan2(points[0]!.x - first.x, points[0]!.z - first.z);
    p.actor.place('stand', p.spot!.kind);
    p.actor.update(0);
    this.depart(p, door, false, points);
  }
  /** 走出去，走到門口就離場 */
  exit(id: string, door: DoorId) {
    const p = this.persons.get(id);
    if (!p?.spot) return;
    if (p.trip) this.settle(p);
    const route = p.spot.seat && ROUTES[door][p.spot.seat];
    if (!route) { this.remove(id); return; }
    p.due = undefined;
    p.actor.hush();
    this.depart(p, door, true, route.slice(0, -1).reverse().map(([x, z]) => new THREE.Vector3(x, 0, z)));
  }
  /** 還在走的人：filmed 說要拍到的就直接到定位，其他人加快走完。回傳有沒有人直接到定位 */
  hurry(filmed: (id: string, seat: SeatId | undefined) => boolean): boolean {
    let moved = false;
    for (const p of this.persons.values()) {
      if (!p.trip) continue;
      if (filmed(p.id, p.trip.out ? undefined : p.spot?.seat)) { this.settle(p); moved = true; } else p.trip.rush = true;
    }
    return moved;
  }
  /** 起立或坐下；還在走的人到了位子才照做 */
  pose(id: string, posture: Posture, delay = 0) {
    const p = this.persons.get(id);
    if (!p?.spot || p.trip?.out || p.posture === posture) return;
    p.posture = posture;
    if (!p.trip) p.due = this.now + delay;
  }
  postureOf(id: string): Posture | undefined { const p = this.persons.get(id); return p?.spot && !p.trip?.out ? p.posture : undefined; }
  mood(id: string, feeling: Mood) {
    const p = this.persons.get(id);
    if (p && p.feeling !== feeling) { p.feeling = feeling; p.actor.mood(feeling); }
  }
  /** 戴上、拿起；沒給就是解開、收起來。已經拿著同一樣就不動 */
  hold(id: string, what?: HeldId) {
    const p = this.persons.get(id);
    if (!p || p.thing?.id === what) return;
    if (p.thing) free(p.thing.held.object);
    p.thing = what && { id: what, held: held(what) };
    if (p.thing) this.group.add(p.thing.held.object);
    p.actor.hold(p.thing?.held);
    p.awake = p.brisk = this.now + CHANGE;
  }
  /** 這個人趴著的樣子（刑場，P10g3）：同一個模型、同一套衣服，閉著眼睛。頭朝 −z，原點在身體中間的地上。模型沒載入就回傳 undefined */
  lying(id: string, hooded: boolean): THREE.Group | undefined {
    const p = this.persons.get(id);
    if (!p) return undefined;
    const { root } = p.actor, at = root.position.clone(), spin = root.rotation.y;
    p.actor.lookAt(undefined);
    p.actor.place('stand');
    root.position.set(0, 0, 0);
    root.rotation.y = 0;
    p.actor.update(0);
    const body = clone(root), group = new THREE.Group();
    root.position.copy(at);
    root.rotation.y = spin;
    this.settle(p);
    body.visible = true;
    body.updateMatrixWorld(true);
    const bone = (name: string) => body.getObjectByName(`Bip01_${name}`);
    for (const eye of ['LEyeBlinkTop', 'REyeBlinkTop']) { const b = bone(eye); if (b) b.position.x -= 0.0165; }
    // 頭轉向一邊，腳背放平，手收在身體兩側
    for (const [name, axis, angle] of LIE) { const b = bone(name); if (b) { spinWorld(b, axis, angle); body.updateMatrixWorld(true); } }
    for (const s of ['L', 'R']) {
      const arm = bone(`${s}_UpperArm`), hand = bone(`${s}_Hand`);
      if (!arm || !hand) continue;
      const from = arm.getWorldPosition(new THREE.Vector3()), now = hand.getWorldPosition(new THREE.Vector3()).sub(from).normalize();
      const turnTo = new THREE.Quaternion().setFromUnitVectors(now, new THREE.Vector3(Math.sign(from.x) * 0.2, -1, 0.1).normalize()), parent = arm.parent!.getWorldQuaternion(new THREE.Quaternion());
      arm.quaternion.premultiply(parent.clone().invert().multiply(turnTo).multiply(parent));
      body.updateMatrixWorld(true);
    }
    if (hooded) {
      const head = bone('Head')!, cloth = hood();
      // 布裡面的頭縮小一點，臉和頭髮才不會穿出來
      const eyes = bone('LEyeBlinkTop')!.getWorldPosition(new THREE.Vector3()).add(bone('REyeBlinkTop')!.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
      head.getWorldPosition(cloth.position).lerp(eyes, 0.4);
      cloth.position.y += 0.01;
      head.scale.setScalar(0.55);
      // 睫毛、馬尾這些透明的髮片在頸後會露出來，戴頭罩時不畫
      body.traverse((o) => { if (o instanceof THREE.Mesh && !Array.isArray(o.material) && /opacity/.test(o.material.name)) o.visible = false; });
      body.add(cloth);
      cloth.position.applyMatrix4(body.matrixWorld.clone().invert());
    }
    body.rotation.set(Math.PI / 2, 0, 0);
    body.position.set(0, LIE_UP, -0.86);
    const turned = new THREE.Group();
    turned.rotation.y = Math.PI;
    turned.add(body);
    group.add(turned);
    return group;
  }
  perform(id: string, anim: AnimId) { void this.get(id)?.perform(anim); }

  /** 說話；其他人看向說話的人，說話的人看審判長（審判長看應訊台）。沒有這個人時，當成玩家在說話 */
  talk(id: string, ms: number) {
    if (this.speaker?.id !== id) this.hush();
    this.get(id)?.talk(ms);
    this.speaker = { id, until: this.now + ms / 1000 };
    this.gazeAt = 0;
  }
  hush() {
    if (this.speaker) this.get(this.speaker.id)?.hush();
    this.speaker = undefined;
  }

  update(dt: number, freezeGallery: boolean) {
    this.now += dt;
    if (this.speaker && this.now > this.speaker.until) this.speaker = undefined;
    if (this.now >= this.gazeAt) { this.gazeAt = this.now + GAZE_STEP; this.updateGaze(); }
    let near = false;
    for (const p of this.persons.values()) {
      if (!p.spot) continue;
      const { trip } = p;
      if (trip && !trip.begun && this.now >= trip.from && !this.blocked(trip)) {
        trip.begun = true;
        void p.actor.walkTo(trip.points, trip.out ? undefined : p.spot.turn).then(() => { if (p.trip === trip) this.arrive(p); });
      }
      if (p.due !== undefined && this.now >= p.due) { p.due = undefined; this.adopt(p); }
      p.lag += dt;
      const slow = !p.spot.seat && this.now >= p.brisk;
      if (!slow || p.lag >= GALLERY_STEP) {
        if (p.spot.seat || !freezeGallery || p.actor.standing || this.now < p.awake) p.actor.update(p.lag * (trip?.rush ? RUSH : 1));
        p.lag = 0;
      }
      const { x, z } = p.actor.root.position;
      if (p.actor.walking && Math.abs(x) < 0.7 && Math.abs(z) < 1.3) near = true;
    }
    this.gate += ((near ? 1 : 0) - this.gate) * Math.min(1, dt * 6);
  }

  /** 攝影機擺好之後才能呼叫。camera 有值時，畫面外的人不畫；softShadows 是手機版腳下的圓形淡影 */
  show(softShadows: boolean, camera?: THREE.Camera) {
    if (camera) frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let n = 0;
    for (const p of this.persons.values()) {
      const { root } = p.actor;
      const { x, y, z } = root.position;
      const shown = p.spot !== undefined && !p.hidden && (!p.trip || p.trip.begun);
      root.visible = shown && (!camera || frustum.intersectsSphere(sphere.set(center.set(x, y + 0.9, z), 1.1)));
      if (p.thing) p.thing.held.object.visible = root.visible;
      if (shown && softShadows && p.actor.standing) this.shadows.setMatrixAt(n++, matrix.makeTranslation(x, y + 0.008, z));
    }
    this.shadows.count = n;
    this.shadows.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.closed = true;
    for (const p of this.persons.values()) { if (p.thing) free(p.thing.held.object); p.actor.dispose(); disposeModel(p.actor.root); }
    this.persons.clear();
    const material = this.shadows.material as THREE.MeshBasicMaterial;
    material.map?.dispose();
    material.dispose();
    this.shadows.geometry.dispose();
    this.shadows.dispose();
  }

  /** 立刻變成最後該有的樣子：進場的到定位，離場的消失 */
  private settle(p: Person) {
    if (p.trip?.out) p.spot = undefined;
    p.trip = p.due = undefined;
    p.actor.hush();
    this.gazeAt = 0;
    if (!p.spot) { p.actor.place('stand'); return; }
    p.actor.root.position.set(...p.spot.at);
    p.actor.root.rotation.y = p.spot.turn;
    p.actor.place(p.posture, p.spot.kind);
    p.actor.update(0);
  }
  private depart(p: Person, door: DoorId, out: boolean, points: THREE.Vector3[]) {
    let from = this.now;
    for (const o of this.persons.values()) if (o !== p && o.trip?.door === door && o.trip.out === out) from = Math.max(from, o.trip.from + GAP);
    p.trip = { door, out, from, order: this.trips++, points, begun: false, rush: false };
  }
  /** 同一扇門，先走的人反方向還沒走完就等一下，才不會撞在一起 */
  private blocked(t: Trip) {
    for (const { trip: o } of this.persons.values()) if (o && o.door === t.door && o.out !== t.out && o.order < t.order) return true;
    return false;
  }
  private arrive(p: Person) {
    const { out } = p.trip!;
    if (out) { this.settle(p); return; }
    p.trip = undefined;
    this.adopt(p);
  }
  private adopt(p: Person) { p.awake = this.now + CHANGE; void (p.posture === 'sit' ? p.actor.sit(p.spot!.kind) : p.actor.stand()); }

  private updateGaze() {
    const focus = this.speaker?.id ?? this.occupant('witness');
    const target = focus && this.persons.get(focus)?.spot ? this.get(focus)?.face() : this.speaker || this.occupant('deskLeft') ? this.eyes : undefined; // 站在辦公桌前的人，沒人說話時也看著玩家
    const chief = this.occupant('presiding') ?? this.occupant('chief');
    const chair = chief ? this.get(chief)?.face() : this.eyes;
    for (const [id, p] of this.persons) p.actor.lookAt(id !== focus ? target : id === chief ? undefined : chair);
  }
}

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
/** 趴著時，在站姿上再轉多少（世界座標的軸，弧度） */
const LIE: [string, THREE.Vector3, number][] = [['Neck', X, 0.3], ['Neck', Y, -0.45], ['Head', Y, -0.85], ['L_Foot', X, 1.05], ['R_Foot', X, 1.05]];
/** 胸口離地多高 */
const LIE_UP = 0.115;
const spinQ = new THREE.Quaternion(), parentQ = new THREE.Quaternion();
function spinWorld(bone: THREE.Object3D, axis: THREE.Vector3, angle: number) {
  bone.parent!.getWorldQuaternion(parentQ);
  spinQ.setFromAxisAngle(axis, angle);
  bone.quaternion.premultiply(spinQ.multiply(parentQ).premultiply(parentQ.clone().invert()));
}

const frustum = new THREE.Frustum();
const matrix = new THREE.Matrix4();
const sphere = new THREE.Sphere();
const center = new THREE.Vector3();

function softCircle(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d')!;
  const g = c.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.5)');
  g.addColorStop(0.5, 'rgba(0,0,0,.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}
