// 畫質分級（docs/SCENES.md S10）。低於 24 fps 就降一級：關陰影 → 降像素比（→ 遠處角色停止動作，P2 加）。
export type Level = 'high' | 'medium' | 'low';
export const LEVEL_NAME: Record<Level, string> = { high: '高', medium: '中', low: '低' };

/** 手機不開即時陰影，所以沒有「高」 */
export const levelsFor = (mobile: boolean): Level[] => (mobile ? ['medium', 'low'] : ['high', 'medium', 'low']);

export function settings(level: Level, mobile: boolean) {
  return { shadows: level === 'high' && !mobile, pixelRatio: level === 'low' ? 1 : mobile ? 1.5 : 2 };
}

export const MIN_FPS = 24;
export const SAMPLE_MS = 2000;

/** 下一個要用的等級；已經夠快或沒有更低的等級時，回傳原本的 */
export function stepDown(level: Level, fps: number, mobile: boolean): Level {
  if (fps >= MIN_FPS) return level;
  const levels = levelsFor(mobile);
  return levels[levels.indexOf(level) + 1] ?? level;
}

export const isMobile = () => matchMedia('(max-width: 768px), (pointer: coarse)').matches;
