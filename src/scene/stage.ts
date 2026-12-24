// 舞台：渲染器、燈光、鏡位切換、畫質分級。場景內容由外面加進來。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Vec3 } from './layout.ts';
import { blendPose, shotPose, type Pose, type ShotId } from './shots.ts';
import { levelsFor, SAMPLE_MS, settings, stepDown, type Level } from './quality.ts';

const MOVE_MS = 600;
/** 材質第一次顯示要編譯，這段時間不列入量測 */
const WARM_UP_MS = 1500;

export interface Stats { fps: number; calls: number; triangles: number; level: Level; auto: boolean }

export class Stage {
  readonly scene = new THREE.Scene();
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(50, 1, 0.1, 40);
  /** 每半秒回報一次 */
  onStats: (s: Stats) => void = () => {};
  /** 每一格開始前呼叫，dt 是秒 */
  onFrame: (dt: number) => void = () => {};

  private host: HTMLElement;
  private mobile: boolean;
  private environment: THREE.WebGLRenderTarget;
  private sun = new THREE.DirectionalLight('#fff3e0', 0.5);
  private observer: ResizeObserver;
  private calm = matchMedia('(prefers-reduced-motion: reduce)');
  private shot: ShotId;
  private face: Vec3 | undefined;
  private pose: Pose;
  private move: { from: Pose; start: number } | null = null;
  private level: Level;
  private auto = true;
  private measuring = false;
  private settled = Infinity;
  private last = 0;
  private window = { start: 0, frames: 0 };
  private sample = { start: 0, frames: 0 };

  constructor(host: HTMLElement, shot: ShotId, mobile: boolean) {
    this.host = host;
    this.mobile = mobile;
    this.shot = shot;
    this.level = levelsFor(mobile)[0]!;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping; // 不用 ACES：法袍的藍、紫會變亮
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = 0.6;
    this.scene.background = new THREE.Color('#f7f1e4');
    this.sun.position.set(1.5, 6, 3);
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 4;
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 11, bottom: -9, near: -8, far: 20 });
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#b9a58a', 1.2), this.sun);

    host.append(this.renderer.domElement);
    this.pose = shotPose(shot, false);
    this.applyLevel();
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    document.addEventListener('visibilitychange', this.restart);
    this.renderer.setAnimationLoop(this.tick);
  }

  get current(): ShotId { return this.shot; }

  /** face：說話者實際的臉部位置 */
  goTo(shot: ShotId, face?: Vec3) {
    this.shot = shot;
    this.face = face;
    if (this.calm.matches) this.snap();
    else this.move = { from: this.pose, start: performance.now() };
  }

  setQuality(level: Level | 'auto') {
    this.auto = level === 'auto';
    this.level = level === 'auto' ? levelsFor(this.mobile)[0]! : level;
    this.applyLevel();
    this.measuring = false;
    if (this.auto) this.startMeasuring();
  }

  /** 場景載入完才開始自動偵測，免得把載入時的卡頓算進去 */
  startMeasuring() {
    this.settled = performance.now() + WARM_UP_MS;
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
    this.camera.updateProjectionMatrix();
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
    this.onFrame(dt);
    this.draw();
    this.count(now);
  };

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
