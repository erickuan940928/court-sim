// 法庭上的人：載入、就位、視線、起立坐下、換證人。誰坐哪裡由外面給的名單決定。
import * as THREE from 'three';
import { CAST } from '../content/cast.ts';
import { Actor, type Seat as SeatKind } from './actor.ts';
import { GALLERY_SEATS, SEATS, type SeatId, type Vec3 } from './layout.ts';
import { animPrefix, disposeModel, loadAvatar, loadClip, type Quality } from './models.ts';

export interface Place { id: string; at: Vec3; turn: number; pose: 'sit' | 'stand'; kind: SeatKind; seat?: SeatId; gallery?: true }

const at = (id: string, seat: SeatId, pose: 'sit' | 'stand' = 'sit', kind: SeatKind = 'table'): Place =>
  ({ id, at: SEATS[seat].at, turn: SEATS[seat].turn, pose, kind, seat });

/** 審判期日的基本名單 */
export const COURT_PLACES: Place[] = [
  at('presiding', 'presiding'), at('judge_a', 'judgeLeft'), at('judge_b', 'judgeRight'),
  at('clerk', 'clerk'), at('interpreter', 'interpreter'),
  at('prosecutor', 'prosecutor'), at('defender', 'defender'), at('defendant', 'defendant'), at('daughter', 'participant'),
  at('witness_ruan', 'witness', 'stand'), at('interp_vi', 'specialInterpreter', 'stand'), at('bailiff', 'bailiff', 'stand'),
  at('witness_cai', 'waiting', 'sit', 'chair'),
  ...GALLERY_SEATS.map(([x, z], i): Place => ({ id: `citizen_${i + 1}`, at: [x, 0, z], turn: Math.PI, pose: 'sit', kind: 'chair', gallery: true })),
];
export const JUDGES = ['presiding', 'judge_a', 'judge_b'];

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

interface Person { place: Place; actor: Actor; hidden: boolean; gone: boolean; lag: number }

const DOOR_Z = 6.5;
const GALLERY_STEP = 0.1; // 旁聽人每秒更新 10 次

export class People {
  readonly group = new THREE.Group();
  private readonly persons = new Map<string, Person>();
  private readonly seats = new Map<SeatId, string>();
  private readonly shadows: THREE.InstancedMesh;
  private timers: { at: number; run: () => void }[] = [];
  private now = 0;
  private speaker: { id: string; until: number } | undefined;
  private closed = false;
  private swapped = false;
  /** 活動門開的程度，0～1 */
  gate = 0;

  constructor() {
    const material = new THREE.MeshBasicMaterial({ map: softCircle(), transparent: true, depthWrite: false, toneMapped: false });
    this.shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.85, 0.85).rotateX(-Math.PI / 2), material, 32);
    this.shadows.count = 0;
    this.shadows.frustumCulled = false;
    this.group.add(this.shadows);
  }

  /** 全部載入後才算完成；載好一個就先出現一個。回傳成功的人數 */
  async load(places: Place[], quality: Quality, onProgress: (done: number, total: number) => void): Promise<number> {
    let done = 0;
    let ok = 0;
    const kinds = { m: new Set<SeatKind>(), f: new Set<SeatKind>() };
    const sexOf = (id: string) => (animPrefix(id) === 'f_' ? 'f' : 'm');
    for (const p of places) kinds[sexOf(p.id)].add(p.kind);
    const clips = new Map<string, THREE.AnimationClip>();
    const ready = Promise.all((['m', 'f'] as const).flatMap((sex) => clipNames(sex, kinds[sex]).map(async (name) => {
      clips.set(`${sex}_${name}`, await loadClip(`${sex}_${name}`));
    })));
    await Promise.all(places.map(async (place) => {
      try {
        const member = CAST.find((c) => c.id === place.id)!;
        const [root] = await Promise.all([loadAvatar(member, quality), ready]);
        if (this.closed) return disposeModel(root);
        const sex = sexOf(place.id);
        const actor = new Actor(root, sex, (name) => {
          const clip = clips.get(`${sex}_${name}`);
          if (!clip) throw new Error(`沒有載入動作 ${sex}_${name}`);
          return clip;
        });
        const person: Person = { place, actor, hidden: false, gone: false, lag: Math.random() * GALLERY_STEP };
        this.settle(person);
        actor.update(0);
        this.persons.set(place.id, person);
        this.group.add(root);
        ok++;
      } catch (e) {
        console.error(place.id, e);
      }
      onProgress(++done, places.length);
    }));
    return ok;
  }

  get(id: string): Actor | undefined { return this.persons.get(id)?.actor; }
  /** 目前坐（站）在某個位置的人 */
  occupant(seat: SeatId): string | undefined { return this.seats.get(seat); }
  hide(id: string, hidden: boolean) { const p = this.persons.get(id); if (p) p.hidden = hidden; }

  faceAt(seat: SeatId): Vec3 | undefined {
    const id = this.seats.get(seat);
    return id ? this.get(id)?.face().toArray() as Vec3 | undefined : undefined;
  }

  /** 全體起立；except 的人不動。每人隨機晚 0～0.4 秒 */
  standAll(except: string[]) {
    for (const [id, p] of this.persons) if (!except.includes(id) && !p.actor.standing) this.later(Math.random() * 0.4, () => void p.actor.stand());
  }
  /** 有座位的人坐下，本來就站著的人不動 */
  sitAll() {
    for (const p of this.persons.values()) {
      if (p.place.pose === 'sit' && p.actor.standing && !p.actor.walking && this.home(p)) this.later(Math.random() * 0.4, () => { if (!p.actor.walking) void p.actor.sit(); });
    }
  }
  /** 說話；其他人看向說話的人，說話的人看審判長（審判長看應訊台） */
  talk(id: string, ms: number) {
    if (this.speaker && this.speaker.id !== id) this.get(this.speaker.id)?.hush();
    this.get(id)?.talk(ms);
    this.speaker = { id, until: this.now + ms / 1000 };
    this.updateGaze();
  }

  /** 阮氏秋與通譯離場，蔡萬壽從候席走到應訊台。再按一次就回到原位 */
  swapWitness(): 'swapped' | 'reset' {
    const [ruan, viet, cai] = ['witness_ruan', 'interp_vi', 'witness_cai'].map((id) => this.persons.get(id));
    if (!ruan || !viet || !cai) return 'reset';
    this.timers = [];
    if (this.swapped) {
      this.swapped = false;
      for (const p of [ruan, viet, cai]) this.settle(p);
      this.updateGaze();
      return 'reset';
    }
    this.swapped = true;
    this.speaker = undefined;
    for (const seat of ['witness', 'specialInterpreter', 'waiting'] as const) this.seats.delete(seat);
    for (const p of [ruan, viet, cai]) p.actor.hush();
    const out = [new THREE.Vector3(0, 0, -1.2), new THREE.Vector3(0, 0, DOOR_Z)];
    const leave = (p: Person, points: THREE.Vector3[]) => p.actor.walkTo(points, 0).then(() => { if (this.swapped) p.gone = true; });
    void leave(ruan, [new THREE.Vector3(-0.25, 0, -2), ...out]);
    this.later(0.9, () => void leave(viet, [new THREE.Vector3(0.45, 0, -1.8), ...out]));
    const { at: spot, turn } = SEATS.witness;
    this.later(3.2, () => {
      void cai.actor.walkTo([new THREE.Vector3(1.6, 0, -1.5), new THREE.Vector3(0.35, 0, -2.35), new THREE.Vector3(...spot)], turn).then(() => {
        if (!this.swapped) return;
        this.seats.set('witness', cai.place.id);
        this.updateGaze();
      });
    });
    this.updateGaze();
    return 'swapped';
  }

  /** camera 有值時，畫面外的人不畫；softShadows 是手機版腳下的圓形淡影 */
  update(dt: number, o: { freezeGallery: boolean; softShadows: boolean; camera?: THREE.Camera }) {
    this.now += dt;
    const due = this.timers.filter((t) => t.at <= this.now);
    this.timers = this.timers.filter((t) => t.at > this.now);
    for (const t of due) t.run();
    if (this.speaker && this.now > this.speaker.until) { this.speaker = undefined; this.updateGaze(); }

    if (o.camera) {
      o.camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(o.camera.projectionMatrix, o.camera.matrixWorldInverse));
    }
    let n = 0;
    let near = false;
    for (const p of this.persons.values()) {
      const { root } = p.actor;
      const { x, y, z } = root.position;
      if (!p.gone) {
        p.lag += dt;
        if (!p.place.gallery) { p.actor.update(dt); p.lag = 0; }
        else if (p.lag >= GALLERY_STEP) { if (!o.freezeGallery || p.actor.standing) p.actor.update(p.lag); p.lag = 0; }
      }
      const shown = !p.gone && !p.hidden;
      root.visible = shown && (!o.camera || frustum.intersectsSphere(sphere.set(center.set(x, y + 0.9, z), 1.1)));
      if (shown && p.actor.walking && Math.abs(x) < 0.7 && Math.abs(z) < 1.3) near = true;
      if (shown && o.softShadows && p.actor.standing) this.shadows.setMatrixAt(n++, matrix.makeTranslation(x, y + 0.008, z));
    }
    this.shadows.count = n;
    this.shadows.instanceMatrix.needsUpdate = true;
    this.gate += ((near ? 1 : 0) - this.gate) * Math.min(1, dt * 6);
  }

  dispose() {
    this.closed = true;
    for (const p of this.persons.values()) { p.actor.dispose(); disposeModel(p.actor.root); }
    this.persons.clear();
    const material = this.shadows.material as THREE.MeshBasicMaterial;
    material.map?.dispose();
    material.dispose();
    this.shadows.geometry.dispose();
    this.shadows.dispose();
  }

  private settle(p: Person) {
    const { at: spot, turn, pose, kind, seat } = p.place;
    p.gone = false;
    p.actor.hush();
    p.actor.root.position.set(...spot);
    p.actor.root.rotation.y = turn;
    p.actor.place(pose, kind);
    if (seat) this.seats.set(seat, p.place.id);
    this.updateGaze();
  }
  private home(p: Person) {
    const { x, z } = p.actor.root.position;
    return Math.hypot(x - p.place.at[0], z - p.place.at[2]) < 0.05;
  }
  private later(seconds: number, run: () => void) { this.timers.push({ at: this.now + seconds, run }); }

  private updateGaze() {
    const focus = this.speaker?.id ?? this.seats.get('witness');
    const target = focus ? this.get(focus)?.face() : undefined;
    const chair = this.get('presiding')?.face();
    for (const [id, p] of this.persons) p.actor.lookAt(id !== focus ? target : id === 'presiding' ? undefined : chair);
  }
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
