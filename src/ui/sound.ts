// 聲音（SCENES S9）。全部用 WebAudio 合成，沒有音檔、沒有配音。瀏覽器不支援或不讓播的時候安靜地略過，不影響遊戲。
import type { SceneId } from '../engine/types.ts';
import type { Noise, SoundId } from './sound-cues.ts';

export type Loudness = 'on' | 'low' | 'off';
const VOLUME: Record<Loudness, number> = { on: 0.8, low: 0.3, off: 0 };
/** 房間：回音幾秒、回音多大、空調聲多大 */
const ROOM: Record<SceneId, { tail: number; wet: number; air: number }> = {
  court: { tail: 1.1, wet: 0.28, air: 0.022 }, courtCitizen: { tail: 1.2, wet: 0.3, air: 0.022 }, selection: { tail: 1.0, wet: 0.26, air: 0.02 },
  shop: { tail: 0.45, wet: 0.14, air: 0.01 }, works: { tail: 1.4, wet: 0.3, air: 0.02 }, worksAfter: { tail: 1.5, wet: 0.32, air: 0.006 }, car: { tail: 0.12, wet: 0.06, air: 0.008 }, hotel: { tail: 0.3, wet: 0.1, air: 0.014 }, stationSuspect: { tail: 0.4, wet: 0.16, air: 0.016 }, inquirySuspect: { tail: 0.4, wet: 0.14, air: 0.014 }, holding: { tail: 0.9, wet: 0.26, air: 0.012 }, intake: { tail: 1.0, wet: 0.28, air: 0.014 }, cell: { tail: 0.7, wet: 0.24, air: 0.008 }, jailMeet: { tail: 0.5, wet: 0.18, air: 0.013 }, visitRoom: { tail: 0.6, wet: 0.2, air: 0.014 }, flower: { tail: 0.4, wet: 0.12, air: 0.012 }, myRoom: { tail: 0.3, wet: 0.1, air: 0.008 }, clerkRoom: { tail: 0.45, wet: 0.14, air: 0.014 }, prisonMeet: { tail: 0.8, wet: 0.24, air: 0.012 },
  jailVisit: { tail: 0.5, wet: 0.18, air: 0.013 }, chamber: { tail: 1.3, wet: 0.35, air: 0.01 }, prison: { tail: 0.8, wet: 0.24, air: 0.012 }, station: { tail: 0.4, wet: 0.16, air: 0.016 }, inquiryDefense: { tail: 0.4, wet: 0.14, air: 0.014 },
  deliberation: { tail: 0.45, wet: 0.15, air: 0.016 }, inquiry: { tail: 0.4, wet: 0.14, air: 0.014 }, inquiryWitness: { tail: 0.4, wet: 0.14, air: 0.014 }, plant: { tail: 1.4, wet: 0.3, air: 0.012 }, detentionCourt: { tail: 0.6, wet: 0.2, air: 0.018 }, briefing: { tail: 0.45, wet: 0.15, air: 0.016 }, office: { tail: 0.3, wet: 0.1, air: 0.01 },
};
const random = (a: number, b: number) => a + Math.random() * (b - a);

/** 合成器。給正式的 AudioContext，或檢查用的 OfflineAudioContext */
export class Synth {
  readonly out: GainNode;
  private readonly dry: GainNode;
  private readonly wet: GainNode;
  private readonly echo: ConvolverNode;
  private readonly air: GainNode;
  private readonly noise: AudioBuffer;
  private readonly hum: AudioBufferSourceNode;
  /** 還沒走完的腳步聲和門，下一步開始時要收掉 */
  private walk: GainNode | undefined;
  private scene: SceneId | undefined;
  private readonly ctx: BaseAudioContext;

  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    // 幾個聲音疊在一起時不破音
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10; limit.ratio.value = 8; limit.attack.value = 0.002; limit.release.value = 0.15;
    this.out.connect(limit).connect(ctx.destination);
    this.dry = ctx.createGain(); this.dry.connect(this.out);
    this.wet = ctx.createGain(); this.echo = ctx.createConvolver(); this.echo.connect(this.wet).connect(this.out);
    this.noise = this.buffer(2, () => 1);
    this.air = ctx.createGain(); this.air.gain.value = 0;
    const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 260;
    this.hum = ctx.createBufferSource(); this.hum.buffer = this.noise; this.hum.loop = true;
    this.hum.connect(low).connect(this.air).connect(this.out);
    this.hum.start();
  }
  private buffer(seconds: number, shape: (k: number) => number) {
    const n = Math.ceil(seconds * this.ctx.sampleRate), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n);
    return b;
  }

  room(scene: SceneId) {
    if (scene === this.scene) return;
    this.scene = scene;
    const { tail, wet, air } = ROOM[scene], now = this.ctx.currentTime;
    this.echo.buffer = this.buffer(tail, (k) => (1 - k) ** 4);
    this.wet.gain.value = wet;
    this.air.gain.cancelScheduledValues(now);
    this.air.gain.setTargetAtTime(air, now, 0.5);
  }

  /** 一段過濾過的雜訊：type 型、f 頻率、q 尖銳度、rise 變大要幾秒、fall 變小要幾秒 */
  private puff(to: AudioNode, at: number, type: BiquadFilterType, f: number, q: number, rise: number, fall: number, loud: number, slide = f) {
    const s = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; s.loop = true;
    filter.type = type; filter.Q.value = q; filter.frequency.setValueAtTime(f, at); filter.frequency.exponentialRampToValueAtTime(slide, at + rise + fall);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + rise); g.gain.exponentialRampToValueAtTime(0.0001, at + rise + fall);
    s.connect(filter).connect(g).connect(to);
    s.start(at, Math.random()); s.stop(at + rise + fall + 0.02);
  }
  /** 一個會衰減的音：木頭、金屬 */
  private ring(to: AudioNode, at: number, f: number, fall: number, loud: number, end = f) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(end, at + fall);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, at + fall);
    o.connect(g).connect(to);
    o.start(at); o.stop(at + fall + 0.02);
  }
  private bus() {
    const g = this.ctx.createGain();
    g.connect(this.dry); g.connect(this.echo);
    return g;
  }

  /** 前一步沒走完的腳步和門收掉：3D 裡的人這時會直接到位 */
  settle() {
    const now = this.ctx.currentTime;
    if (this.walk) this.walk.gain.setTargetAtTime(0, now, 0.04);
    this.walk = undefined;
  }
  play({ id, at, away }: Noise) {
    const t = this.ctx.currentTime + at;
    if (id === 'steps' || id === 'open' || id === 'close') this.walk ??= this.bus();
    const to = id === 'steps' || id === 'open' || id === 'close' ? this.walk! : this.bus();
    this.make[id](to, t, away === true);
  }
  private readonly make: Record<SoundId, (to: AudioNode, t: number, away: boolean) => void> = {
    gavel: (to, t) => {
      const k = random(0.97, 1.03);
      this.puff(to, t, 'bandpass', 2400 * k, 0.8, 0.001, 0.025, 0.36);
      this.ring(to, t, 420 * k, 0.11, 0.28, 330 * k); this.ring(to, t, 905 * k, 0.06, 0.15); this.ring(to, t, 1630 * k, 0.035, 0.08); this.ring(to, t, 150, 0.13, 0.2, 95);
    },
    chairs: (to, t) => {
      for (let i = 0; i < 9; i++) {
        const at = t + random(0, 0.75);
        this.puff(to, at, 'bandpass', random(500, 1100), 1.2, 0.09, random(0.16, 0.3), random(0.05, 0.11), random(350, 700));
        if (i % 3 === 0) this.ring(to, at + 0.12, random(120, 190), 0.07, 0.07, 90);
      }
      for (let i = 0; i < 4; i++) this.puff(to, t + i * 0.18, 'highpass', 2600, 0.5, 0.12, 0.25, 0.028);
    },
    steps: (to, t, away) => {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const loud = away ? 1 - (i / n) * 0.75 : 0.35 + (i / n) * 0.65, at = t + i * 0.52 + random(-0.015, 0.015);
        this.ring(to, at, 130, 0.07, 0.16 * loud, 70); this.puff(to, at, 'bandpass', random(900, 1300), 1.1, 0.002, 0.045, 0.1 * loud); this.puff(to, at + 0.09, 'bandpass', 1900, 0.9, 0.01, 0.05, 0.022 * loud);
      }
    },
    open: (to, t) => { this.ring(to, t, 760, 0.03, 0.06); this.puff(to, t, 'bandpass', 2100, 2, 0.002, 0.03, 0.12); this.puff(to, t + 0.08, 'lowpass', 420, 0.7, 0.18, 0.35, 0.1, 240); },
    close: (to, t) => { this.puff(to, t, 'lowpass', 300, 0.7, 0.01, 0.16, 0.4, 140); this.ring(to, t, 105, 0.16, 0.24, 62); this.puff(to, t + 0.05, 'bandpass', 1900, 2, 0.002, 0.03, 0.09); },
    paper: (to, t) => { for (let i = 0; i < 4; i++) this.puff(to, t + i * 0.07 + random(0, 0.03), 'bandpass', random(2600, 4600), 0.7, random(0.02, 0.05), random(0.05, 0.12), random(0.08, 0.16), random(2200, 5200)); },
    put: (to, t) => { this.ring(to, t, 210, 0.09, 0.26, 130); this.puff(to, t, 'bandpass', 1100, 0.9, 0.001, 0.04, 0.22); this.ring(to, t + 0.09, 240, 0.05, 0.08, 170); },
    // 刑場的一聲槍響：先是短促的爆裂聲，再來低沉的一聲，最後在水泥房間裡散掉。比法槌大很多
    shot: (to, t) => {
      this.puff(to, t, 'highpass', 1800, 0.5, 0.0005, 0.05, 0.3); this.puff(to, t, 'lowpass', 2600, 0.6, 0.002, 0.34, 0.92, 180);
      this.ring(to, t, 120, 0.45, 0.75, 38); this.puff(to, t + 0.05, 'lowpass', 700, 0.5, 0.03, 1.4, 0.5, 120);
    },
    cuffs: (to, t) => { for (let i = 0; i < 6; i++) { const at = t + i * 0.055 + random(0, 0.03); this.ring(to, at, random(2700, 3300), 0.07, 0.035); this.ring(to, at, random(4700, 5600), 0.05, 0.022); } },
  };
}

/** 遊戲用的開關：第一次點畫面之後才會有聲音，切到別的 App 時停下來 */
export class Sound {
  private ctx: AudioContext | undefined;
  private synth: Synth | undefined;
  private loud: Loudness = 'on';
  private scene: SceneId | undefined;
  private failed = false;

  constructor() {
    // iPhone 接完電話、切回來之後要再點一下才能恢復
    for (const e of ['pointerup', 'keydown'] as const) addEventListener(e, () => this.wake(), { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.ctx?.suspend().catch(() => {});
      else this.wake();
    });
  }
  volume(loud: Loudness) {
    this.loud = loud;
    if (loud !== 'off') this.wake();
    if (this.ctx && this.synth) this.synth.out.gain.setTargetAtTime(this.scene ? VOLUME[loud] : 0, this.ctx.currentTime, 0.05);
    if (loud === 'off') void this.ctx?.suspend().catch(() => {});
  }
  private wake() {
    if (this.failed || this.loud === 'off' || !this.scene || document.hidden) return;
    try {
      if (!this.ctx) {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        this.ctx = new AudioContext({ latencyHint: 'interactive' });
        this.synth = new Synth(this.ctx);
        this.synth.out.gain.value = VOLUME[this.loud];
        this.synth.room(this.scene);
      }
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    } catch { this.failed = true; }
  }
  /** 進入遊戲或換場景 */
  enter(scene: SceneId) {
    this.scene = scene;
    this.wake();
    this.synth?.room(scene);
    this.volume(this.loud);
  }
  /** 演這一步的聲音 */
  play(list: Noise[]) {
    if (this.loud === 'off' || this.ctx?.state !== 'running') return;
    this.synth!.settle();
    for (const n of list) this.synth!.play(n);
  }
  /** 離開遊戲畫面 */
  leave() {
    this.scene = undefined;
    this.synth?.settle();
    this.volume(this.loud);
    // 淡出之後停下來，首頁不用一直開著
    setTimeout(() => { if (!this.scene) void this.ctx?.suspend().catch(() => {}); }, 300);
  }
}
export const sound = new Sound();
