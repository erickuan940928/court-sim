// 名牌與螢幕上的文字：全部畫在同一張畫布貼圖上，一個材質就夠。
import * as THREE from 'three';
import type { Builder } from './builder.ts';

const WOOD = ['審判長', '法官', '國民法官1', '國民法官2', '國民法官3', '國民法官4', '國民法官5', '國民法官6', '備位1', '備位2'] as const;
const PLASTIC = ['書記官', '通譯', '檢察官', '辯護人', '被告', '訴訟參與人', '應訊台', '證人候席',
  '學習法官（檢察官）席', '學習律師席', '記者席', '旁聽席', '報到處', '證人'] as const;
export type LabelText = (typeof WOOD)[number] | (typeof PLASTIC)[number];

const COLS = 2;
const CELL_W = 512;
const CELL_H = 128;
const TEXTS: readonly LabelText[] = [...WOOD, ...PLASTIC];
const TRANSCRIPT = Math.ceil(TEXTS.length / COLS) * COLS; // 最後一列兩格合成筆錄畫面
const ROWS = TRANSCRIPT / COLS + 1;
const FONT = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

/** 貼圖上的範圍：左、下、寬、高（0～1） */
function cell(index: number, span = 1): [number, number, number, number] {
  return [(index % COLS) / COLS, 1 - (Math.floor(index / COLS) + 1) / ROWS, span / COLS, 1 / ROWS];
}

export function createLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL_W;
  canvas.height = ROWS * CELL_H;
  const c = canvas.getContext('2d')!;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  TEXTS.forEach((text, i) => {
    const x = (i % COLS) * CELL_W;
    const y = Math.floor(i / COLS) * CELL_H;
    const wood = i < WOOD.length;
    c.fillStyle = wood ? '#d8b483' : '#f4f3ee';
    c.fillRect(x, y, CELL_W, CELL_H);
    c.fillStyle = wood ? '#2a190c' : '#1b2230';
    const size = Math.min(88, (CELL_W * 0.9) / text.length);
    c.font = `600 ${size}px ${FONT}`;
    c.fillText(text, x + CELL_W / 2, y + CELL_H / 2 + 4);
  });
  // 筆錄畫面：只有標題與示意的字行
  const y = (TRANSCRIPT / COLS) * CELL_H;
  c.fillStyle = '#eef1f4';
  c.fillRect(0, y, canvas.width, CELL_H);
  c.fillStyle = '#26415f';
  c.fillRect(0, y, canvas.width, 34);
  c.fillStyle = '#ffffff';
  c.font = `600 26px ${FONT}`;
  // 這塊區域貼到螢幕上會橫向壓縮約 4.6 倍，字先拉寬
  c.save();
  c.translate(canvas.width / 2, y + 18);
  c.scale(4.6, 1);
  c.fillText('筆錄', 0, 0);
  c.restore();
  c.fillStyle = '#8b95a1';
  [820, 900, 640, 860].forEach((w, i) => c.fillRect(50, y + 48 + i * 19, w, 7));

  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function quad(b: Builder, area: [number, number, number, number], w: number, h: number, x: number, y: number, z: number, turn: { x?: number; y?: number }) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, area[0] + uv.getX(i) * area[2], area[1] + uv.getY(i) * area[3]);
  b.add('label', g, x, y, z, turn);
}

/** 立在桌上的名牌，兩面都有字且都是正的。y 是桌面高度，turn 是正面的方向 */
export function plate(b: Builder, text: LabelText, x: number, y: number, z: number, turn = 0, width = 0.48) {
  const index = TEXTS.indexOf(text);
  const h = width / 4;
  b.at(x, y, z, turn, () => {
    b.box(index < WOOD.length ? 'walnut' : 'plastic', width + 0.02, h + 0.02, 0.024, 0, h / 2 + 0.01, 0);
    quad(b, cell(index), width, h, 0, h / 2 + 0.01, 0.0135, {});
    quad(b, cell(index), width, h, 0, h / 2 + 0.01, -0.0135, { y: Math.PI });
  });
}

/** 貼在板面上的席位牌，只有正面 */
export function sign(b: Builder, text: LabelText, x: number, y: number, z: number, turn = 0, width = 0.48) {
  b.at(x, y, z, turn, () => quad(b, cell(TEXTS.indexOf(text)), width, width / 4, 0, 0, 0, {}));
}

/** 顯示筆錄的畫面，(x, y, z) 是中心，面向 −Z（坐在桌後的人） */
export function transcript(b: Builder, w: number, h: number, x: number, y: number, z: number, tilt: number) {
  quad(b, cell(TRANSCRIPT, 2), w, h, x, y, z, { x: tilt, y: Math.PI });
}
