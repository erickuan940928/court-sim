// 整組 3D：舞台、場景、人物接在一起。開發頁和遊戲共用。一次只顯示一個場景。
import * as THREE from 'three';
import type { ItemId, PictureId, SceneId, SpotId } from '../engine/types.ts';
import { createCourt, type Court } from './court.ts';
import { createMaterials, type MaterialSet } from './materials.ts';
import { People } from './people.ts';
import { exhibitTable, free, item, recordScreen, screens, SPOTS, sweep } from './props.ts';
import { SCREENS } from './rooms-citizen.ts';
import { DESK_LAMP, EYES, LIGHT, ROOMS, type Room } from './rooms.ts';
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
  /** 桌上的東西、證物桌、牆上的螢幕 */
  private readonly things = new Map<SpotId, { id: ItemId; object: THREE.Group }>();
  private table: THREE.Group | undefined;
  private screens = screens();
  private picture: PictureId | undefined;
  /** 書記官桌上的螢幕（P14a） */
  private readonly notes = recordScreen();

  constructor(host: HTMLElement, shot: ShotId, mobile: boolean, scenes: readonly SceneId[] = ['court']) {
    const stage = this.stage = new Stage(host, shot, mobile);
    this.materials = createMaterials(mobile ? 'lo' : 'hi', Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
    const court = this.court = scenes.includes('court') ? createCourt(this.materials) : undefined;
    for (const id of scenes) { const make = ROOMS[id]; if (make) this.rooms.set(id, make(this.materials)); }
    if (scenes.includes('office')) {
      this.deskLamp = new THREE.PointLight('#ffd6a0', 0, 0, 2);
      this.deskLamp.position.set(...DESK_LAMP);
      stage.scene.add(this.deskLamp);
    }
    const { people } = this;
    if (court) stage.scene.add(court.group);
    for (const room of this.rooms.values()) stage.scene.add(room.group);
    stage.scene.add(people.group, this.notes.group);
    this.enter(scenes[0]!, 'day', '');
    stage.faceOf = (id) => {
      const { to } = SHOTS[id];
      return typeof to === 'string' ? people.faceAt(to) : undefined;
    };
    stage.onFrame = (dt) => {
      this.time = performance.now() / 1000; // 聲音照真正的時間播，落槌也要，畫面頓了才不會對不上（P19）
      people.update(dt, stage.quality.freezeGallery);
      court?.openGate(people.gate);
      this.swing();
    };
    stage.onView = () => {
      // 離開法檯時，等鏡頭越過桌子才把審判長、椅子與名牌放回來
      const c = stage.camera.position;
      const [x, y, z] = SHOTS[this.scene === 'courtCitizen' ? 'nineBench' : 'bench'].from;
      const own = ['bench', 'benchTop', 'nineBench', 'cBenchTop'].includes(stage.current) || Math.hypot(c.x - x, c.y - y, c.z - z) < 2.6;
      court?.hidePresiding(own);
      if (this.scene) this.rooms.get(this.scene)?.hideJudge(own);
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
      // 每個場景的螢幕位置不同，換好以後由 lay 重新打開
      this.screens.show();
      free(this.screens.group);
      this.picture = undefined;
      this.screens = screens(SCREENS[scene as keyof typeof SCREENS]);
      this.stage.scene.add(this.screens.group);
    }
    // 只有辦公室和被告線的場景（P13a）分日夜
    const v = LIGHT[['office', 'works', 'worksAfter', 'car', 'hotel', 'cell', 'clerkRoom', 'myRoom'].includes(scene) ? (scene === 'car' && light === 'night' ? 'street' : light) : 'day'];
    this.stage.setLight(v);
    (this.materials.get('sky') as THREE.MeshBasicMaterial).color.set(v.sky);
    (this.materials.get('lamp') as THREE.MeshBasicMaterial).color.set(v.lamp);
    (this.materials.get('shade') as THREE.MeshStandardMaterial).emissiveIntensity = v.shade;
    if (this.deskLamp) this.deskLamp.intensity = scene === 'office' ? v.deskLamp : 0;
    this.rooms.get(scene)?.setClock(date);
  }

  /** 桌上的東西和螢幕，和現在的比對，只換有變的。先 enter 換好場景 */
  lay(items: Partial<Record<SpotId, ItemId>>, picture?: PictureId, record?: readonly string[]) {
    const book = Object.values(items).includes('notebook');                    // 國民法官線：寫在自己的筆記本上（P15a）
    this.notes.show(!book && (this.scene === 'court' || this.scene === 'courtCitizen') ? record : undefined);
    const spots = SPOTS[this.scene as keyof typeof SPOTS] ?? {};
    for (const [at, old] of this.things) if (items[at] !== old.id || !spots[at]) { free(old.object); this.things.delete(at); }
    for (const at of Object.keys(items) as SpotId[]) {
      const spot = spots[at], id = items[at];
      if (!spot || !id || this.things.has(at)) continue;
      const object = ((id === 'lying' || id === 'hooded') && this.people.lying('defendant', id === 'hooded')) || item(id);
      const [x, y, z] = spot.at;
      object.position.set(x, id === 'boxes' ? 0 : y, z); // 卷證箱自己有推車，放地上
      object.rotation.y = spot.turn;
      this.things.set(at, { id, object });
      this.stage.scene.add(object);
    }
    for (const { id, object } of this.things.values()) if (id === 'notebook') (object.userData['write'] as (lines?: readonly string[]) => void)(record);
    const exhibit = this.things.get('exhibit');
    if (exhibit && exhibit.id !== 'boxes' && !this.table) {
      this.table = exhibitTable();
      this.table.position.set(0, 0, -4.5);
      this.stage.scene.add(this.table);
    }
    if (this.table) this.table.visible = exhibit !== undefined && exhibit.id !== 'boxes';
    if (picture !== this.picture) this.screens.show(this.picture = picture);
  }

  /** 一位法官審理的案件（P18） */
  solo(on: boolean) { this.court?.solo(on); }

  /** 敲幾下。回傳敲完要幾秒 */
  gavel(times: number): number {
    if (!this.court && ![...this.rooms.values()].some((r) => r.liftGavel)) return 0;
    const now = performance.now() / 1000;
    for (let i = 0; i < times; i++) this.strikes.push(now + i * STRIKE_GAP);
    return times * STRIKE_GAP;
  }
  private swing() {
    this.strikes = this.strikes.filter((t) => this.time < t + STRIKE);
    const t = this.strikes.length ? (this.time - this.strikes[0]!) / STRIKE : -1;
    const k = t < 0 ? 0 : t < 0.65 ? Math.sin((t / 0.65) * (Math.PI / 2)) : 1 - ((t - 0.65) / 0.35) ** 2;
    this.court?.liftGavel(k);
    for (const room of this.rooms.values()) room.liftGavel?.(k);
  }

  dispose() {
    this.people.dispose();
    for (const { object } of this.things.values()) free(object);
    if (this.table) free(this.table);
    this.screens.show();
    free(this.screens.group);
    sweep();
    this.court?.dispose();
    for (const room of this.rooms.values()) room.dispose();
    this.materials.dispose();
    this.stage.dispose();
  }
}
