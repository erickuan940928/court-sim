// 這一步要出什麼聲音（SCENES S9）。純函式：比對前後兩個畫面，不碰 WebAudio，沒有 3D 也一樣能用。
// 聲音只跟著畫面上發生的事，不表示選得好不好、對不對。
import type { Step } from '../engine/engine.ts';
import type { View } from '../engine/state.ts';
import type { ItemId } from '../engine/types.ts';

export type SoundId = 'gavel' | 'chairs' | 'steps' | 'open' | 'close' | 'paper' | 'put' | 'cuffs' | 'shot';
/** at＝這一步開始之後幾秒；away＝腳步越走越遠 */
export interface Noise { id: SoundId; at: number; away?: true }

/** 換場時先等畫面變黑，和 show.ts 的 FADE_MS 一樣。減少動態時不變黑，也就不用等 */
export const FADE = 0.3;
/** 法槌抬起再落下、兩下之間，和 rig.ts 一樣 */
export const STRIKE = 0.4;
export const STRIKE_GAP = 0.5;
/** 刑場槍響的那一格，聲音和「一聲槍響。」的字幕一起出現。看格的代號，不看鏡位，因為前後幾格用同一個鏡位 */
export const SHOT = 'A6.exec.1792', SHOTS = [SHOT, 'S6.cham.110'];
const HARD: readonly ItemId[] = ['wrench', 'boxes', 'lunch', 'lunches', 'drawBox', 'webPost', 'hushPhone', 'callPhone', 'deskPhone', 'audioPlayer', 'friendPhone', 'groupPhone', 'searchPhone', 'motherPhone', 'courtPhone'];

export function noises(before: View, { game, cues, fade }: Pick<Step, 'game' | 'cues' | 'fade'>, calm = false): Noise[] {
  const { view } = game.state, list: Noise[] = [], t0 = fade && !calm ? FADE : 0;
  let after = t0, walkers = 0;
  for (const c of cues) {
    if ('gavel' in c) {
      for (let i = 0; i < c.gavel; i++) list.push({ id: 'gavel', at: t0 + i * STRIKE_GAP + STRIKE });
      after = t0 + c.gavel * STRIKE_GAP;
    } else if ('enter' in c && walkers++ < 2) list.push({ id: 'open', at: t0 }, { id: 'steps', at: t0 + 0.5 });
    else if ('exit' in c && walkers++ < 2) list.push({ id: 'steps', at: t0 + 0.7, away: true }, { id: 'close', at: t0 + 4.2 });
  }
  if (cues.some((c) => 'all' in c)) list.push({ id: 'chairs', at: after + 0.1 });
  if (SHOTS.includes(game.node)) list.push({ id: 'shot', at: t0 + 0.15 });
  // 換場的時候東西本來就在桌上，不出聲；同一場裡新拿出來的才有
  if (before.scene === view.scene && !fade) {
    const held = Object.keys({ ...before.held, ...view.held }) as (keyof View['held'])[];
    const change = held.filter((w) => before.held[w] !== view.held[w]);
    if (change.some((w) => before.held[w] === 'cuffs' || view.held[w] === 'cuffs')) list.push({ id: 'cuffs', at: t0 + 0.2 });
    const laid = (Object.keys(view.items) as (keyof View['items'])[]).filter((k) => view.items[k] !== before.items[k]).map((k) => view.items[k]!);
    if (laid.some((i) => HARD.includes(i))) list.push({ id: 'put', at: t0 + 0.15 });
    if (laid.some((i) => !HARD.includes(i)) || change.some((w) => view.held[w] === 'paper')) list.push({ id: 'paper', at: t0 + 0.1 });
  }
  return list.sort((a, b) => a.at - b.at);
}
