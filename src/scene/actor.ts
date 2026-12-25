// 人物控制：動作切換、起立坐下、說話、眨眼、轉頭、走路。
// 來自 docs/samples/actor.ts（已用 18 名角色實測）。標「注意」的地方不要改。
import * as THREE from 'three';
import { Arms, type Held } from './props.ts';

const DEG = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const WALK = { m: 1.4, f: 1.29 };          // walk_neutral 原速播放時的行走速度，公尺／秒

export type Mood = 'neutral' | 'nervous' | 'sad';
export type Seat = 'table' | 'chair';      // table：面前有桌子；chair：長椅、候席
export type AnimId = 'sit' | 'stand' | 'nod' | 'shake' | 'read' | 'calm' | 'nervous' | 'sad';   // 劇本 anim 欄的代號

type Vec3 = [number, number, number];
interface Layer { bone: THREE.Object3D; q: THREE.Quaternion; p: THREE.Vector3 }
interface Step { at: number; run: () => void; done: () => void }

export class Actor {
  readonly root: THREE.Object3D;
  private readonly sex: 'm' | 'f'; private readonly clip: (name: string) => THREE.AnimationClip; private readonly mixer: THREE.AnimationMixer;
  private readonly jaw: Layer; private readonly neck: Layer; private readonly head: Layer; private readonly lids: Layer[]; private readonly layers: Layer[];
  private skirt: THREE.Object3D | undefined; private action: THREE.AnimationAction | undefined; private target: THREE.Vector3 | undefined;
  private pose: 'sit' | 'stand' | 'walk' = 'stand'; private seat: Seat = 'table'; private feeling: Mood = 'neutral';
  private queue: Step | undefined; private walk: { points: THREE.Vector3[]; turn: number | undefined; done: () => void } | undefined;
  private t = 0; private talkUntil = 0; private mouth = 0; private yaw = 0; private order = 0;
  private readonly arms: Arms; private thing: Held | undefined; private armsUntil = 0; private readonly reach: { L?: Vec3; R?: Vec3 } = {};
  private blinkAt = 1 + Math.random() * 4; private fidgetAt = 0;

  /** root：載入的模型，放在座位或站位；clip：用檔名（不含 m_、f_）取得動作 */
  constructor(root: THREE.Object3D, sex: 'm' | 'f', clip: (name: string) => THREE.AnimationClip) {
    this.root = root; this.sex = sex; this.clip = clip; this.mixer = new THREE.AnimationMixer(root);
    root.traverse(o => { if (((o as THREE.Mesh).material as THREE.Material | undefined)?.name === 'robe_skirt') this.skirt = o; });
    const layer = (name: string): Layer => { const bone = root.getObjectByName('Bip01_' + name); if (!bone) throw new Error('模型缺少骨頭 ' + name); return { bone, q: bone.quaternion.clone(), p: bone.position.clone() }; };
    this.jaw = layer('MJaw'); this.neck = layer('Neck'); this.head = layer('Head'); this.lids = [layer('LEyeBlinkTop'), layer('REyeBlinkTop')];
    this.arms = new Arms(root);
    // 注意：手臂也要每格還原，不然動作沒更新的時候會越轉越歪
    this.layers = [this.jaw, this.neck, this.head, ...this.lids, ...this.arms.layers.map(bone => ({ bone, q: bone.quaternion.clone(), p: bone.position.clone() }))];
  }

  get standing() { return this.pose !== 'sit'; }
  get walking() { return this.walk !== undefined; }
  /** 臉的中心（世界座標）：兩眼中間往下一點 */
  face(out = new THREE.Vector3()): THREE.Vector3 {
    const [l, r] = this.lids; r!.bone.getWorldPosition(out).add(l!.bone.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5); out.y -= 0.03; return out;
  }

  /** 直接放好，不播過場。換場、讀檔時用 */
  place(pose: 'sit' | 'stand', seat: Seat = 'table') {
    this.order++; this.clear(); this.pose = pose; this.seat = seat; this.fidgetAt = this.t + 6 + Math.random() * 12;
    this.play(this.rest(), 0); if (this.skirt) this.skirt.visible = pose === 'stand';
  }
  /** 起立，站好才算完成 */
  stand(): Promise<void> {
    if (this.pose !== 'sit') return Promise.resolve();
    this.pose = 'stand'; if (this.skirt) this.skirt.visible = true;
    return this.after(this.play('sit_stand_up_chair_01', 0.5, true), 0.3, () => this.play(this.rest(), 0.3));
  }
  sit(seat: Seat = this.seat): Promise<void> {
    if (this.pose === 'sit') return Promise.resolve();
    this.order++; this.clear(); this.pose = 'sit'; this.seat = seat; this.fidgetAt = this.t + 8 + Math.random() * 12;
    return this.after(this.play('sit_down_chair_01', 0.25, true), 0.1, () => { this.play(this.rest(), 0.5); if (this.skirt) this.skirt.visible = false; });
  }
  talk(ms: number) { this.talkUntil = this.t + ms / 1000; if (this.pose === 'stand' && !this.queue) this.play(this.rest(), 0.4); }
  hush() { this.talkUntil = 0; }
  /** 站著時播一次性的動作，例如點頭 gestic_listen_accept_01、搖頭 gestic_listen_deny_01 */
  gesture(name: string): Promise<void> {
    if (this.pose !== 'stand' || this.queue) return Promise.resolve();
    return this.after(this.play(name, 0.3, true), 0.3, () => this.play(this.rest(), 0.3));
  }
  mood(feeling: Mood) { this.feeling = feeling; if (this.pose === 'sit' && !this.queue) this.play(this.rest(), 0.6); }
  lookAt(target?: THREE.Vector3) { this.target = target; }
  /** 拿起、戴上東西；沒給就是放下。東西的模型由外面加進場景 */
  hold(thing?: Held) { this.thing = thing; this.armsUntil = this.t + 3; }
  /** 執行劇本 anim 欄的代號 */
  perform(id: AnimId): Promise<void> {
    if (id === 'sit') return this.sit();
    if (id === 'stand') return this.stand();
    if (id === 'nod' || id === 'shake' || id === 'read') return this.gesture({ nod: 'gestic_listen_accept_01', shake: 'gestic_listen_deny_01', read: 'documents_idle' }[id]);
    this.mood(id === 'calm' ? 'neutral' : id); return Promise.resolve();
  }
  /** 沿著點走過去，最後轉到 turn（y 軸弧度）；沒給就走到為止，不再轉身。坐著的人會先起立 */
  async walkTo(points: THREE.Vector3[], turn?: number): Promise<void> {
    const order = ++this.order; await this.stand(); if (order !== this.order) return;   // 起立途中被叫去做別的事
    this.clear(); this.pose = 'walk'; this.play('walk_neutral', 0.25);
    return new Promise(done => { this.walk = { points: points.map(p => p.clone()), turn, done }; });
  }

  update(dt: number) {
    this.t += dt; const talking = this.t < this.talkUntil;
    if (this.queue && this.t >= this.queue.at) { const q = this.queue; this.queue = undefined; q.run(); q.done(); }
    if (this.walk) this.step(dt);
    if (this.pose === 'stand' && !this.queue && !talking && this.action?.getClip().name.includes('talk')) this.play(this.rest(), 0.4);   // 說完把手放下
    if (this.pose === 'sit' && !this.queue && !talking && this.t > this.fidgetAt) {                                                       // 坐久了偶爾動一下
      this.fidgetAt = this.t + 10 + Math.random() * 12;
      void this.after(this.play(`sit_${this.seat}_${Math.random() < 0.7 ? 'idle_look_around' : 'gestic_thoughtful'}`, 0.6, true), 0.6, () => this.play(this.rest(), 0.6));
    }

    // 注意：mixer 發現數值和上一格相同時不會重寫骨頭，直接往上加會越加越多。
    // 所以要先還原成動作給的姿勢，更新完再記一次，最後才疊加。
    for (const l of this.layers) { l.bone.quaternion.copy(l.q); l.bone.position.copy(l.p); }
    this.mixer.update(dt);
    for (const l of this.layers) { l.q.copy(l.bone.quaternion); l.p.copy(l.bone.position); }
    this.carry(dt);

    const open = talking ? 0.25 + 0.75 * Math.abs(Math.sin(this.t * 8.5)) * (0.65 + 0.35 * Math.sin(this.t * 2.7)) : 0;
    this.mouth += (open - this.mouth) * Math.min(1, dt * 20); this.jaw.bone.rotateZ(this.mouth * 8 * DEG);   // 注意：正值張嘴，負值會閉過頭
    const b = this.t - this.blinkAt; if (b > 0.14) this.blinkAt = this.t + 3 + Math.random() * 3;
    if (b > 0 && b <= 0.14) for (const l of this.lids) l.bone.position.x -= 0.01 * Math.sin(Math.PI * b / 0.14);   // 注意：眼皮要位移，旋轉沒有作用
    let want = 0;
    if (this.target && !this.walk) { const d = this.target.clone().sub(this.root.position); want = THREE.MathUtils.clamp(wrap(Math.atan2(d.x, d.z) - this.root.rotation.y), -40 * DEG, 40 * DEG); }
    this.yaw += (want - this.yaw) * (1 - Math.exp(-4 * dt)); turn(this.neck.bone, this.yaw * 0.35); turn(this.head.bone, this.yaw * 0.65);
  }
  /** 把手帶到東西該在的地方，再擺東西。dt 是 0（換場、讀檔）就直接到位 */
  private carry(dt: number) {
    if (!this.thing && this.t > this.armsUntil) return;
    const want = this.thing?.hands[this.pose !== 'sit' ? 'stand' : this.seat === 'chair' ? 'chair' : 'sit'], k = dt ? Math.min(1, dt * 7) : 1;
    for (const s of ['L', 'R'] as const) {                          // 坐下、起立時手慢慢移過去，不會跳一下
      const to = want?.[s], now = this.reach[s]; if (!to) { delete this.reach[s]; continue; }
      this.reach[s] = now ? [0, 1, 2].map(i => now[i]! + (to[i]! - now[i]!) * k) as Vec3 : [...to];
    }
    this.arms.update(this.thing && this.reach, dt);
    if (this.thing) { const { wrists, palms } = this.arms.points(); this.thing.place(wrists, palms, this.root); }
  }
  dispose() { this.clear(); this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.root); this.root.removeFromParent(); }

  /** 沒有特別動作時的姿勢 */
  private rest(): string {
    if (this.pose === 'sit') return this.feeling === 'nervous' && this.sex === 'm' ? `sit_${this.seat}_idle_nervous_01` : `sit_${this.seat}_idle_neutral_01`;
    return this.t >= this.talkUntil ? 'idle_neutral_01' : this.feeling === 'neutral' ? `gestic_talk_neutral_0${Math.random() < 0.5 ? 1 : 2}` : `gestic_talk_${this.feeling}_01`;
  }
  private play(name: string, fade = 0.3, once = false): THREE.AnimationAction {
    const a = this.mixer.clipAction(this.clip(name)), old = this.action, walk = name === 'walk_neutral'; if (a === old && !once) return a;
    a.reset(); a.clampWhenFinished = once; a.setLoop(once ? THREE.LoopOnce : walk ? THREE.LoopRepeat : THREE.LoopPingPong, once ? 1 : Infinity); a.timeScale = 1;
    if (!once && !walk) { a.time = Math.random() * a.getClip().duration; a.timeScale = 0.9 + Math.random() * 0.2; }   // 錯開每個人的節奏
    if (old && old !== a) { if (fade > 0) { old.fadeOut(fade); a.fadeIn(fade); } else old.stop(); }
    this.action = a; return a.play();
  }
  /** 一次性動作結束前 early 秒接下一個 */
  private after(a: THREE.AnimationAction, early: number, run: () => void): Promise<void> {
    this.queue?.done(); return new Promise(done => { this.queue = { at: this.t + a.getClip().duration - early, run, done }; });
  }
  private clear() { this.queue?.done(); this.queue = undefined; this.walk?.done(); this.walk = undefined; }
  private step(dt: number) {
    const w = this.walk!, at = this.root.position, goal = w.points[0];
    if (!goal) {                                                    // 走到了，原地轉向
      if (w.turn === undefined) { this.walk = undefined; this.pose = 'stand'; w.done(); return; }
      const d = wrap(w.turn - this.root.rotation.y), s = 4 * dt; if (Math.abs(d) > s) { this.root.rotation.y += Math.sign(d) * s; return; }
      this.root.rotation.y = w.turn; this.walk = undefined; this.pose = 'stand'; this.play(this.rest(), 0.3); w.done(); return;
    }
    const dx = goal.x - at.x, dz = goal.z - at.z, far = Math.hypot(dx, dz), len = WALK[this.sex] * dt;
    this.root.rotation.y += wrap(Math.atan2(dx, dz) - this.root.rotation.y) * Math.min(1, dt * 8);
    if (far > len) { at.x += dx / far * len; at.z += dz / far * len; } else { at.x = goal.x; at.z = goal.z; w.points.shift(); if (!w.points.length) this.play('idle_neutral_01', 0.3); }
  }
}

const pq = new THREE.Quaternion(), yq = new THREE.Quaternion();
/** 在世界座標裡水平多轉 yaw 弧度，不必管骨頭自己的軸向。正值＝轉向人物自己的左邊 */
function turn(bone: THREE.Object3D, yaw: number) {
  bone.parent!.getWorldQuaternion(pq); yq.setFromAxisAngle(UP, yaw); bone.quaternion.premultiply(yq.multiply(pq).premultiply(pq.clone().invert()));
}
