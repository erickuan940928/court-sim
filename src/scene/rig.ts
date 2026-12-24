// 刑事法庭的整組 3D：舞台、法庭、人物接在一起。開發頁和遊戲共用。
import { createCourt, type Court } from './court.ts';
import { createMaterials, type MaterialSet } from './materials.ts';
import { People } from './people.ts';
import { SHOTS, type ShotId } from './shots.ts';
import { Stage } from './stage.ts';

const STRIKE = 0.4; // 抬起再落下
const STRIKE_GAP = 0.5;

export class Rig {
  readonly stage: Stage;
  readonly people = new People();
  readonly materials: MaterialSet;
  private readonly court: Court;
  private time = 0;
  private strikes: number[] = [];

  constructor(host: HTMLElement, shot: ShotId, mobile: boolean) {
    const stage = this.stage = new Stage(host, shot, mobile);
    this.materials = createMaterials(mobile ? 'lo' : 'hi', Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
    const court = this.court = createCourt(this.materials);
    const { people } = this;
    stage.scene.add(court.group, people.group);
    stage.faceOf = (id) => {
      const { to } = SHOTS[id];
      return typeof to === 'string' ? people.faceAt(to) : undefined;
    };
    stage.onFrame = (dt) => {
      this.time += dt;
      people.update(dt, stage.quality.freezeGallery);
      court.openGate(people.gate);
      this.swing();
    };
    const [x, y, z] = SHOTS.bench.from;
    stage.onView = () => {
      // 離開法檯時，等鏡頭越過桌子才把審判長、椅子與名牌放回來
      const c = stage.camera.position;
      const own = stage.current === 'bench' || Math.hypot(c.x - x, c.y - y, c.z - z) < 2.6;
      court.hidePresiding(own);
      people.hide('presiding', own);
      const { shadows } = stage.quality;
      // 有即時陰影時不能略過畫面外的人，影子會不見
      people.show(!shadows, shadows ? undefined : stage.camera);
    };
  }

  /** 敲幾下。回傳敲完要幾秒 */
  gavel(times: number): number {
    for (let i = 0; i < times; i++) this.strikes.push(this.time + i * STRIKE_GAP);
    return times * STRIKE_GAP;
  }
  private swing() {
    this.strikes = this.strikes.filter((t) => this.time < t + STRIKE);
    const t = this.strikes.length ? (this.time - this.strikes[0]!) / STRIKE : -1;
    this.court.liftGavel(t < 0 ? 0 : t < 0.65 ? Math.sin((t / 0.65) * (Math.PI / 2)) : 1 - ((t - 0.65) / 0.35) ** 2);
  }

  dispose() {
    this.people.dispose();
    this.court.dispose();
    this.materials.dispose();
    this.stage.dispose();
  }
}
