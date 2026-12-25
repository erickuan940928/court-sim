// 設定：改了立即生效並存起來
import { isMobile, levelsFor, type Level } from '../scene/quality.ts';
import type { Saves } from '../engine/save.ts';
import { sound, type Loudness } from './sound.ts';

export interface Options { size: 'm' | 'l' | 'xl'; hints: boolean; timer: boolean; motion: 'auto' | 'on' | 'off'; quality: 'auto' | Level; sound: Loudness }
const DEFAULT: Options = { size: 'm', hints: false, timer: true, motion: 'auto', quality: 'auto', sound: 'on' };
const ALLOWED: { [K in keyof Options]: readonly Options[K][] } = {
  size: ['m', 'l', 'xl'], hints: [true, false], timer: [true, false], motion: ['auto', 'on', 'off'], quality: ['auto', ...levelsFor(isMobile())], sound: ['on', 'low', 'off'],
};
const system = matchMedia('(prefers-reduced-motion: reduce)');

export class Settings {
  readonly value: Options = { ...DEFAULT };
  /** 遊戲畫面用來即時套用 */
  onChange: () => void = () => {};
  private readonly saves: Saves;
  constructor(saves: Saves) {
    this.saves = saves;
    const old = saves.loadOptions();
    for (const k of Object.keys(DEFAULT) as (keyof Options)[]) if ((ALLOWED[k] as readonly unknown[]).includes(old[k])) Object.assign(this.value, { [k]: old[k] });
    this.apply();
    system.addEventListener('change', () => this.apply());
  }
  set<K extends keyof Options>(key: K, value: Options[K]) {
    this.value[key] = value;
    this.saves.saveOptions(this.value);
    this.apply();
  }
  /** 減少動態 */
  get calm() { return this.value.motion === 'on' || (this.value.motion === 'auto' && system.matches); }
  private apply() {
    document.documentElement.dataset.size = this.value.size;
    document.documentElement.classList.toggle('calm', this.calm);
    document.documentElement.classList.toggle('hints', this.value.hints);
    sound.volume(this.value.sound);
    this.onChange();
  }
}
