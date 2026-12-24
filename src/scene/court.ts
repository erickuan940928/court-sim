// 刑事法庭（docs/SCENES.md S1）。只有空間與家具，不含人物與劇情。
import * as THREE from 'three';
import { Builder } from './builder.ts';
import * as F from './furniture.ts';
import { createLabelTexture, plate, sign } from './labels.ts';
import { DESK_TOP, DESKS, PLATFORM, PODIUM, ROOM, SEATS, type Desk, type Seat } from './layout.ts';
import type { MaterialId, MaterialSet } from './materials.ts';

export interface Court {
  group: THREE.Group;
  /** 玩家坐在審判長位置時，隱藏自己的椅子、螢幕與名牌 */
  hidePresiding: (hidden: boolean) => void;
  /** 欄杆中央的活動門，0 是關、1 是開 */
  openGate: (k: number) => void;
  /** 法槌抬起的程度，0 是放在槌座上 */
  liftGavel: (k: number) => void;
  dispose: () => void;
}

/** 槌座的位置 [x, z] */
const GAVEL: [number, number] = [0.3, DESKS.bench.at[1] - 0.02];

type Place = { at: readonly [number, number, number]; turn: number };

export function createCourt(materials: MaterialSet): Court {
  const group = new THREE.Group();
  const labelTexture = createLabelTexture();
  const contactTexture = softSquare();
  const label = new THREE.MeshStandardMaterial({ map: labelTexture, roughness: 0.5 });
  const contact = new THREE.MeshBasicMaterial({ map: contactTexture, transparent: true, depthWrite: false, toneMapped: false });
  const material = (key: string) => (key === 'label' ? label : key === 'contact' ? contact : materials.get(key as MaterialId));

  function finish<T extends THREE.Mesh>(mesh: T, key: string): T {
    mesh.name = key;
    mesh.castShadow = !['wall', 'ceiling', 'floor', 'lamp', 'contact', 'label'].includes(key); // 天花板不能擋住主光
    mesh.receiveShadow = !['lamp', 'contact'].includes(key);
    return mesh;
  }
  function meshes(b: Builder) {
    const g = new THREE.Group();
    for (const [key, geometry] of b.merged()) g.add(finish(new THREE.Mesh(geometry, material(key)), key));
    return g;
  }
  function instances(make: (b: Builder) => void, places: Place[]) {
    const b = new Builder();
    make(b);
    return [...b.merged()].map(([key, geometry]) => {
      const mesh = finish(new THREE.InstancedMesh(geometry, material(key), places.length), key);
      places.forEach((p, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeRotationY(p.turn).setPosition(...p.at)));
      mesh.computeBoundingSphere();
      group.add(mesh);
      return mesh;
    });
  }

  const b = new Builder();
  room(b);
  bench(b);
  floorDesks(b);
  gallery(b);
  group.add(meshes(b));

  const own = new Builder();
  const top = PLATFORM.height + DESK_TOP;
  const benchZ = DESKS.bench.at[1];
  F.lowMonitor(own, 0.62, benchZ - 0.12, top, -0.3);
  plate(own, '審判長', 0, top, benchZ + 0.28);
  const ownGroup = meshes(own);
  group.add(ownGroup);

  const hammer = new Builder();
  F.gavel(hammer);
  const gavelGroup = meshes(hammer);
  const { y, z: back, turn } = F.GAVEL_GRIP;
  gavelGroup.position.set(GAVEL[0] + Math.sin(turn) * back, top + y, GAVEL[1] + Math.cos(turn) * back);
  gavelGroup.rotation.set(0, turn, 0, 'YXZ');
  group.add(gavelGroup);

  // 審判長的椅子排最後，少畫一張就等於隱藏
  const judgeChairs = instances((c) => F.chair(c, true), [SEATS.judgeLeft, SEATS.judgeRight, SEATS.presiding]);
  const chairs: Place[] = [SEATS.clerk, SEATS.interpreter, SEATS.prosecutor, SEATS.participant, SEATS.companion, SEATS.defender, SEATS.defendant];
  for (const x of [-4.3, -3.4, -2.4, -1.5, 1.6, 2.9, 4.2]) chairs.push({ at: [x, 0, 1.65], turn: Math.PI });
  instances((c) => F.chair(c, false), chairs);
  instances((c) => F.longSeat(c, 4.2), [2.4, 3.5, 4.6, 5.7].flatMap((z) => [-2.95, 2.95].map((x): Place => ({ at: [x, 0, z], turn: Math.PI }))));
  instances((c) => F.longSeat(c, 1.2), [-2, 2].map((x): Place => ({ at: [x, 0, -0.6], turn: Math.PI })));

  // 活動門：兩扇共用同一組零件，轉軸在兩側，往旁聽區推開
  const leaves = instances((c) => {
    c.box('oak', 0.56, 0.05, 0.06, 0.3, 0.86, 0);
    c.box('walnut', 0.56, 0.62, 0.03, 0.3, 0.5, 0);
    c.box('metal', 0.03, 0.08, 0.06, 0.52, 0.76, 0);
  }, [{ at: [-0.6, 0, 0], turn: 0 }, { at: [0.6, 0, 0], turn: Math.PI }]);

  return {
    group,
    openGate(k) {
      for (const m of leaves) for (const s of [0, 1]) {
        m.setMatrixAt(s, new THREE.Matrix4().makeRotationY(s ? Math.PI + k * 1.45 : -k * 1.45).setPosition(s ? 0.6 : -0.6, 0, 0));
        m.instanceMatrix.needsUpdate = true;
      }
    },
    liftGavel(k) { gavelGroup.rotation.x = -0.7 * k; },
    hidePresiding(hidden) {
      ownGroup.visible = !hidden;
      for (const m of judgeChairs) m.count = hidden ? 2 : 3;
    },
    dispose() {
      group.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      for (const x of [label, contact, labelTexture, contactTexture]) x.dispose();
    },
  };
}

function room(b: Builder) {
  const { left, right, back, front, height } = ROOM;
  const w = right - left;
  const d = front - back;
  const z = (front + back) / 2;
  b.plane('floor', w, d, 0, 0, z, { x: -Math.PI / 2 });
  b.plane('ceiling', w, d, 0, height, z, { x: Math.PI / 2 });
  b.plane('wall', w, height, 0, height / 2, back);
  b.plane('wall', w, height, 0, height / 2, front, { y: Math.PI });
  b.plane('wall', d, height, left, height / 2, z, { y: Math.PI / 2 });
  b.plane('wall', d, height, right, height / 2, z, { y: -Math.PI / 2 });
  // 踢腳板與天花板收邊
  for (const [key, h, y] of [['walnut', 0.12, 0.06], ['oak', 0.08, height - 0.04]] as const) {
    for (const s of [-1, 1]) {
      b.box(key, 0.03, h, d, s * (right - 0.015), y, z);
      b.box(key, w, h, 0.03, 0, y, s > 0 ? front - 0.015 : back + 0.015);
    }
  }
  for (const x of [-3.4, 0, 3.4]) for (const at of [-8.2, -5, -1.8, 1.4, 4.6]) {
    b.box('lamp', 1.5, 0.03, 0.32, x, height - 0.012, at);
    b.box('metal', 1.56, 0.02, 0.38, x, height - 0.008, at);
  }

  // 法檯後方：素面直條木牆，不放任何徽記
  b.box('walnut', 8.4, 3.2, 0.04, 0, 1.6, back + 0.03);
  for (let i = 0; i < 60; i++) b.box('oak', 0.09, 3.16, 0.045, -4.13 + i * 0.14, 1.6, back + 0.07);
  b.box('walnut', 8.5, 0.07, 0.14, 0, 3.23, back + 0.07);

  // 三條分開的動線：法官後側門、在押被告左側門、旁聽門
  b.at(4.85, 0, back + 0.01, 0, () => F.door(b, 0.9, 2.1, 1));
  b.at(left + 0.01, 0, -5.5, Math.PI / 2, () => F.door(b, 0.9, 2.1, 1));
  b.at(0, 0, front - 0.01, Math.PI, () => F.door(b, 1.7, 2.2, 2));

  // 播放證據的大螢幕
  for (const s of [-1, 1]) {
    b.box('black', 0.05, 0.96, 1.66, s * 5.43, 2.1, -4.1);
    b.box('screen', 0.012, 0.9, 1.6, s * 5.404, 2.1, -4.1);
  }
}

function bench(b: Builder) {
  const { left, right, back, front, height } = PLATFORM;
  b.box('walnut', right - left, height, front - back, 0, height / 2, (front + back) / 2);
  F.contact(b, right - left, front - back, 0, (front + back) / 2);
  for (const s of [-1, 1]) b.box('oak', 0.36, height / 2, 1.1, s * (right + 0.18), height / 4, -8.7);

  const desk = DESKS.bench;
  b.at(desk.at[0], height, desk.at[1], desk.turn, () => F.judgesBench(b, desk.length, desk.depth, height));
  const top = height + DESK_TOP;
  const z = desk.at[1];
  for (const s of [-1, 1]) {
    plate(b, '法官', s * 1.7, top, z + 0.28);
    F.lowMonitor(b, s * 2.32, z - 0.12, top, s * -0.3);
    F.microphone(b, s * 1.35, z + 0.1, top);
  }
  F.microphone(b, -0.19, z + 0.1, top);
  F.gavelBlock(b, ...GAVEL, top);
}

function floorDesks(b: Builder) {
  const at = (d: Desk, make: () => void) => b.at(d.at[0], 0, d.at[1], d.turn, () => { F.desk(b, d.length, d.depth); make(); });
  // 座位換算成桌子的區域座標：面向 +Z 時不變、面向 −X 時是世界的 +Z、面向 +X 時是世界的 −Z
  const along = (d: Desk, s: Seat) => (d.turn === 0 ? s.at[0] - d.at[0] : (s.at[2] - d.at[1]) * -Math.sign(d.turn));

  at(DESKS.clerk, () => {
    for (const [seat, text] of [[SEATS.clerk, '書記官'], [SEATS.interpreter, '通譯']] as const) {
      const x = along(DESKS.clerk, seat);
      plate(b, text, x, DESK_TOP, 0.24);
      F.monitor(b, x + Math.sign(x) * 0.42, 0.02, DESK_TOP, Math.sign(x) * -0.35);
    }
  });
  at(DESKS.prosecutor, () => {
    const x = along(DESKS.prosecutor, SEATS.prosecutor);
    plate(b, '檢察官', x - 0.36, DESK_TOP, 0.18, -0.75);
    F.microphone(b, x + 0.3, 0.1);
    F.monitor(b, x + 0.75, 0.02, DESK_TOP, -0.35);
  });
  at(DESKS.defense, () => {
    const lawyer = along(DESKS.defense, SEATS.defender);
    const accused = along(DESKS.defense, SEATS.defendant);
    plate(b, '辯護人', lawyer + 0.36, DESK_TOP, 0.18, 0.75);
    plate(b, '被告', accused - 0.34, DESK_TOP, 0.18, 0.75);
    F.microphone(b, lawyer - 0.3, 0.1);
    F.microphone(b, accused + 0.3, 0.1);
    F.monitor(b, (lawyer + accused) / 2, 0.02);
  });
  at(DESKS.participant, () => {
    plate(b, '訴訟參與人', -0.38, DESK_TOP, 0.18, -0.5);
    F.monitor(b, 0.44, 0.04, DESK_TOP, -0.3);
  });
  b.at(PODIUM.at[0], 0, PODIUM.at[1], SEATS.witness.turn, () => {
    F.podium(b, PODIUM.width, PODIUM.depth, PODIUM.height);
    F.microphone(b, 0.3, 0.08, PODIUM.height);
    sign(b, '應訊台', 0, 0.86, PODIUM.depth / 2 - 0.012, 0, 0.44);
  });
}

function gallery(b: Builder) {
  // 欄杆；中央 1.2 公尺寬的活動門另外做，才能開關
  const side = ROOM.right - 0.6;
  b.at(0, 0, 0, 0, () => {
    for (const s of [-1, 1]) {
      F.railing(b, side, 0.9, s * (0.6 + side / 2));
    }
    for (const s of [-1, 1]) sign(b, '證人候席', s * 2, 0.8, 0.045, 0, 0.36);
  });
  for (const s of [-1, 1]) b.at(s * 2.95, 0, 1.2, Math.PI, () => F.desk(b, 4.1, 0.5));
  const z = 1.12;
  plate(b, '學習律師席', -3.85, DESK_TOP, z);
  plate(b, '記者席', -1.95, DESK_TOP, z);
  plate(b, '學習法官（檢察官）席', 2.25, DESK_TOP, z, 0, 0.6);
  for (const s of [-1, 1]) sign(b, '旁聽席', s * 2.95, 0.74, 2.4 + 0.262, 0, 0.36);
}

/** 中間實、邊緣淡出的方形暗影 */
function softSquare(): THREE.CanvasTexture {
  const n = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const c = canvas.getContext('2d')!;
  const image = c.createImageData(n, n);
  const edge = (i: number) => Math.min(1, Math.min(i + 0.5, n - i - 0.5) / (n * 0.3));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = edge(x) * edge(y);
    image.data[(y * n + x) * 4 + 3] = 120 * k * k * (3 - 2 * k);
  }
  c.putImageData(image, 0, 0);
  return new THREE.CanvasTexture(canvas);
}
