// 舞台：渲染器、燈光、鏡位切換、畫質分級。場景內容由外面加進來。
import * as THREE from 'three';
import { applyLight, sunLight } from './light.ts';
import type { Vec3 } from './layout.ts';
import { blendPose, riseOf, shotPose, type Pose, type ShotId } from './shots.ts';
import { levelsFor, SAMPLE_MS, settings, stepDown, type Level } from './quality.ts';

const MOVE_MS = 600;
/** 材質第一次顯示要編譯，這段時間不列入量測 */
const WARM_UP_MS = 1500;
/** 背景準備：開關，和兩件之間隔多久 */
const PREPARE = true;
const PREPARE_MS = 40;

/** 手機橫放：選項在右半邊，把畫面往左移五分之一，中央的人才不會被蓋住（SCENES S7） */
const sideways = matchMedia('(orientation: landscape) and (max-height: 480px)');
const ASIDE = 0.2;
const ASIDE_MS = 300;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export interface Stats { fps: number; calls: number; triangles: number; level: Level; auto: boolean }

export class Stage {
  readonly scene = new THREE.Scene();
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(50, 1, 0.1, 40);
  /** 每半秒回報一次 */
  onStats: (s: Stats) => void = () => {};
  /** 說話者實際的臉部位置；沒有人物時回傳 undefined，用座位表的預設臉高 */
  faceOf: (shot: ShotId) => Vec3 | undefined = () => undefined;
  /** 每一格先呼叫這個更新人物，dt 是秒 */
  onFrame: (dt: number) => void = () => {};
  /** 攝影機擺好之後、畫出來之前呼叫；決定哪些東西在畫面外要隱藏 */
  onView: () => void = () => {};
  /** 減少動態：鏡頭直接切換 */
  calm: () => boolean = () => reduced.matches;

  private host: HTMLElement;
  private mobile: boolean;
  private environment: THREE.WebGLRenderTarget;
  private sun = sunLight();
  private observer: ResizeObserver;
  private size: string | undefined;
  private shot: ShotId;
  private face: Vec3 | undefined;
  private chasing = false;
  private pose: Pose;
  private move: { from: Pose; start: number } | null = null;
  /** 要不要讓出右半邊；shift 是現在移了多少，0～ASIDE */
  private aside = false;
  private shift = 0;
  /** 現在往上移了多少，見 riseOf */
  private rise = 0;
  private level: Level;
  private auto = true;
  private measuring = false;
  private settled = Infinity;
  private last = 0;
  private window = { start: 0, frames: 0 };
  private sample = { start: 0, frames: 0 };
  /** 還沒準備的東西，和上次準備的時間 */
  private rest: THREE.Mesh[] = [];
  private prepared = 0;

  constructor(host: HTMLElement, shot: ShotId, mobile: boolean) {
    this.host = host;
    this.mobile = mobile;
    this.shot = shot;
    this.level = levelsFor(mobile)[0]!;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.environment = applyLight(this.renderer, this.scene, this.sun);
    this.scene.background = new THREE.Color('#f7f1e4');
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 4;
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 11, bottom: -9, near: -8, far: 20 });

    host.append(this.renderer.domElement);
    this.pose = shotPose(shot, false);
    this.applyLevel();
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    document.addEventListener('visibilitychange', this.restart);
    this.renderer.setAnimationLoop(this.tick);
  }

  /** 換光線。燈的數量不變，材質才不用重新編譯 */
  setLight(v: { environment: number; hemisphere: number; sun: number }) {
    this.scene.environmentIntensity = v.environment;
    this.sun.intensity = v.sun;
    for (const o of this.scene.children) if (o instanceof THREE.HemisphereLight) o.intensity = v.hemisphere;
  }

  get current(): ShotId { return this.shot; }

  get quality() { return settings(this.level, this.mobile); }

  /** 這一格有沒有選項。cut：直接切換 */
  makeRoom(on: boolean, cut = false) {
    this.aside = on;
    if (cut) this.slide(Infinity);
  }

  /** cut：不緩動，直接切過去 */
  goTo(shot: ShotId, cut = false) {
    this.shot = shot;
    this.face = this.faceOf(shot);
    this.chasing = false;
    if (cut) this.slide(Infinity);
    if (cut || this.calm()) this.snap();
    else this.move = { from: this.pose, start: performance.now() };
  }

  setQuality(level: Level | 'auto') {
    this.auto = level === 'auto';
    this.level = level === 'auto' ? levelsFor(this.mobile)[0]! : level;
    this.applyLevel();
    this.measuring = false;
    if (this.auto && !this.rest.length) this.startMeasuring();
  }

  /** 場景載入完才開始自動偵測，免得把載入時的卡頓算進去 */
  startMeasuring() {
    this.measuring = false; // 載入時已經開始量的要作廢，不然會把載入的卡頓當成電腦太慢
    this.settled = performance.now() + WARM_UP_MS;
  }

  /**
   * 還沒看過的東西，進場以後在背景一次準備一件，換場景時才不會頓（P19）。
   * 不在載入時一次做完：那樣第一次進章節要多等兩三秒。
   */
  prepareRest() {
    if (!PREPARE) { this.startMeasuring(); return; }
    this.measuring = false;
    this.settled = Infinity;
    const seen = new Set<string>();
    this.scene.traverse((o) => {
      const { material, geometry } = o as THREE.Mesh;
      if (!material || !geometry) return;
      const key = `${geometry.uuid} ${[material].flat().map((m) => m.uuid).join()}`;
      if (!seen.has(key)) { seen.add(key); this.rest.push(o as THREE.Mesh); }
    });
  }

  /** 只畫這一件，畫在角落的一個點，接著正式的畫面會整個蓋過去。要畫在畫布上，材質才會編成同一份 */
  private prepareOne(mesh: THREE.Mesh) {
    const { renderer, scene, camera } = this;
    const line = new Set<THREE.Object3D>();
    for (let o: THREE.Object3D | null = mesh; o; o = o.parent) line.add(o);
    if (!line.has(scene)) return; // 已經收走了
    const saved: [THREE.Object3D, boolean][] = [];
    const set = (o: THREE.Object3D, on: boolean) => { if (o.visible !== on) { saved.push([o, o.visible]); o.visible = on; } };
    // 燈要留著，數量不同材質會編成另一份
    for (const o of line) {
      set(o, true);
      for (const c of o.children) if (!line.has(c) && !(c as THREE.Light).isLight) set(c, false);
    }
    const culled = mesh.frustumCulled;
    mesh.frustumCulled = false;
    renderer.shadowMap.autoUpdate = false;
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 1, 1);
    try { renderer.render(scene, camera); } catch (e) { console.warn('背景準備沒有成功，遊戲可以照常進行', e); this.rest = []; }
    renderer.setScissorTest(false);
    renderer.shadowMap.autoUpdate = true;
    mesh.frustumCulled = culled;
    for (const [o, on] of saved) o.visible = on;
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    document.removeEventListener('visibilitychange', this.restart);
    this.observer.disconnect();
    this.sun.dispose();
    this.environment.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private get portrait() { return this.camera.aspect < 1; }

  private slide(ms: number) {
    const up = this.portrait ? 0 : riseOf(this.shot, this.face);
    const step = this.calm() ? 1 : (0.185 * ms) / ASIDE_MS;
    this.rise += Math.max(-step, Math.min(step, up - this.rise));
    const target = this.aside && sideways.matches ? ASIDE : 0;
    const most = this.calm() ? ASIDE : (ASIDE * ms) / ASIDE_MS;
    this.shift += Math.max(-most, Math.min(most, target - this.shift));
  }

  private snap() {
    this.move = null;
    this.pose = shotPose(this.shot, this.portrait, this.face);
  }

  private resize() {
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    this.camera.aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.snap();
    this.slide(Infinity);
    this.draw();
  }

  private applyLevel() {
    const s = settings(this.level, this.mobile);
    this.sun.castShadow = s.shadows;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, s.pixelRatio));
    this.restart();
  }

  private restart = () => {
    const now = performance.now();
    this.window = { start: now, frames: 0 };
    this.sample = { start: now, frames: 0 };
  };

  private draw() {
    const { from, to, fov } = this.pose;
    this.camera.position.set(...from);
    this.camera.lookAt(...to);
    this.camera.fov = fov;
    const { clientWidth: w, clientHeight: h } = this.host;
    if ((this.shift || this.rise) && w && h) this.camera.setViewOffset(w, h, w * this.shift, h * this.rise, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.onView();
    this.renderer.render(this.scene, this.camera);
  }

  private tick = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    if (this.move) {
      const t = Math.max(0, now - this.move.start) / MOVE_MS;
      const target = shotPose(this.shot, this.portrait, this.face);
      if (t >= 1) this.snap();
      else this.pose = blendPose(this.move.from, target, t);
    }
    const size = document.documentElement.dataset['size'];
    if (size !== this.size) { this.size = size; if (!this.move) this.snap(); } // 看到一半才換字級，鏡位也要馬上跟著換
    this.slide(dt * 1000);
    this.onFrame(dt);
    this.follow(dt);
    if (this.rest.length && !this.move && now - this.prepared >= PREPARE_MS) {
      this.prepareOne(this.rest.shift()!);
      this.prepared = performance.now();
      if (!this.rest.length && this.auto) this.startMeasuring();
    }
    this.draw();
    this.count(now);
  };

  /** 人起立、坐下或換人時，鏡頭跟著臉移動；待機的微小晃動不跟，畫面才穩 */
  private follow(dt: number) {
    const real = this.faceOf(this.shot);
    if (!real) return;
    const face = this.face ?? real;
    const gap = Math.hypot(real[0] - face[0], real[1] - face[1], real[2] - face[2]);
    if (gap > 0.08) this.chasing = true;
    else if (gap < 0.01) this.chasing = false;
    const k = this.calm() ? 1 : 1 - Math.exp(-4 * dt);
    this.face = this.chasing ? [0, 1, 2].map((i) => face[i]! + (real[i]! - face[i]!) * k) as Vec3 : face;
    if (this.chasing && !this.move) this.snap();
  }

  private count(now: number) {
    this.window.frames++;
    const span = now - this.window.start;
    if (span >= 500) {
      const { calls, triangles } = this.renderer.info.render;
      this.onStats({ fps: (this.window.frames * 1000) / span, calls, triangles, level: this.level, auto: this.auto });
      this.window = { start: now, frames: 0 };
    }
    if (now >= this.settled) {
      this.settled = Infinity;
      this.measuring = this.auto;
      this.sample = { start: now, frames: 0 };
    }
    if (!this.measuring) return;
    this.sample.frames++;
    const time = now - this.sample.start;
    if (time < SAMPLE_MS) return;
    const next = stepDown(this.level, (this.sample.frames * 1000) / time, this.mobile);
    if (next === this.level) this.measuring = false;
    else {
      this.level = next;
      this.applyLevel();
    }
  }
}
