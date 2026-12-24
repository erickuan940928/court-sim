// 整組 3D：舞台、場景、人物接在一起。開發頁和遊戲共用。一次只顯示一個場景。
import * as THREE from 'three';
import type { SceneId } from '../engine/types.ts';
import { createCourt, type Court } from './court.ts';
import { createMaterials, type MaterialSet } from './materials.ts';
import { People } from './people.ts';
import { createDetentionCourt, createOffice, DESK_LAMP, EYES, LIGHT, type Room } from './rooms.ts';
import { SHOTS, type ShotId } from './shots.ts';
import { Stage } from './stage.ts';

const STRIKE = 0.4; // 抬起再落下
const STRIKE_GAP = 0.5;

export class Rig {
  readonly stage: Stage;
  readonly people = new People();
  readonly materials: MaterialSet;
  private readonly court: Court | undefined;
  private readonly rooms = new Map<SceneId, Room>();
  private readonly deskLamp: THREE.PointLight | undefined;
  private scene: SceneId | undefined;
  private time = 0;
  private strikes: number[] = [];

  constructor(host: HTMLElement, shot: ShotId, mobile: boolean, scenes: readonly SceneId[] = ['court']) {
    const stage = this.stage = new Stage(host, shot, mobile);
    this.materials = createMaterials(mobile ? 'lo' : 'hi', Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
    const court = this.court = scenes.includes('court') ? createCourt(this.materials) : undefined;
    if (scenes.includes('detentionCourt')) this.rooms.set('detentionCourt', createDetentionCourt(this.materials));
    if (scenes.includes('office')) {
      this.rooms.set('office', createOffice(this.materials));
      this.deskLamp = new THREE.PointLight('#ffd6a0', 0, 0, 2);
      this.deskLamp.position.set(...DESK_LAMP);
      stage.scene.add(this.deskLamp);
    }
    const { people } = this;
    if (court) stage.scene.add(court.group);
    for (const room of this.rooms.values()) stage.scene.add(room.group);
    stage.scene.add(people.group);
    this.enter(scenes[0]!, 'day', '');
    stage.faceOf = (id) => {
      const { to } = SHOTS[id];
      return typeof to === 'string' ? people.faceAt(to) : undefined;
    };
    stage.onFrame = (dt) => {
      this.time += dt;
      people.update(dt, stage.quality.freezeGallery);
      court?.openGate(people.gate);
      this.swing();
    };
    const [x, y, z] = SHOTS.bench.from;
    stage.onView = () => {
      // 離開法檯時，等鏡頭越過桌子才把審判長、椅子與名牌放回來
      const c = stage.camera.position;
      const own = stage.current === 'bench' || Math.hypot(c.x - x, c.y - y, c.z - z) < 2.6;
      court?.hidePresiding(own);
      this.rooms.get('detentionCourt')?.hideJudge(own);
      people.hide('presiding', own);
      const { shadows } = stage.quality;
      // 有即時陰影時不能略過畫面外的人，影子會不見
      people.show(!shadows, shadows ? undefined : stage.camera);
    };
  }

  /** 換到哪個場景、白天還是晚上、掛鐘幾點。都一樣時什麼都不做 */
  enter(scene: SceneId, light: 'day' | 'night', date: string) {
    if (scene !== this.scene) {
      this.scene = scene;
      if (this.court) this.court.group.visible = scene === 'court';
      for (const [id, room] of this.rooms) room.group.visible = id === scene;
      const eyes = EYES[scene];
      this.people.eyes = eyes && new THREE.Vector3(...eyes);
    }
    // 只有辦公室分日夜
    const v = LIGHT[scene === 'office' ? light : 'day'];
    this.stage.setLight(v);
    (this.materials.get('sky') as THREE.MeshBasicMaterial).color.set(v.sky);
    (this.materials.get('lamp') as THREE.MeshBasicMaterial).color.set(v.lamp);
    (this.materials.get('shade') as THREE.MeshStandardMaterial).emissiveIntensity = v.shade;
    if (this.deskLamp) this.deskLamp.intensity = v.deskLamp;
    this.rooms.get(scene)?.setClock(date);
  }

  /** 敲幾下。回傳敲完要幾秒 */
  gavel(times: number): number {
    if (!this.court) return 0;
    for (let i = 0; i < times; i++) this.strikes.push(this.time + i * STRIKE_GAP);
    return times * STRIKE_GAP;
  }
  private swing() {
    this.strikes = this.strikes.filter((t) => this.time < t + STRIKE);
    const t = this.strikes.length ? (this.time - this.strikes[0]!) / STRIKE : -1;
    this.court?.liftGavel(t < 0 ? 0 : t < 0.65 ? Math.sin((t / 0.65) * (Math.PI / 2)) : 1 - ((t - 0.65) / 0.35) ** 2);
  }

  dispose() {
    this.people.dispose();
    this.court?.dispose();
    for (const room of this.rooms.values()) room.dispose();
    this.materials.dispose();
    this.stage.dispose();
  }
}
