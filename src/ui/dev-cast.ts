// 開發用：列出所有角色，確認模型能載入、法袍顏色正確。縮圖各渲染一格，點開才有即時 3D。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAST, type CastMember, type Duty } from '../content/cast.ts';
import { animPrefix, disposeModel, loadAvatar, loadClip, type Quality } from '../scene/models.ts';
import { TRIM } from '../scene/robe.ts';

const TRIM_NAME: Record<Duty, string> = {
  judge: '藍色鑲邊', prosecutor: '紫色鑲邊', lawyer: '白色鑲邊', clerk: '黑色鑲邊', interpreter: '土黃色鑲邊',
};

/** 回傳離開這一頁時要呼叫的清理函式 */
export function showCast(root: HTMLElement): () => void {
  root.innerHTML = `
    <main class="cast">
      <header>
        <a class="button" href="#home">回首頁</a>
        <h1>全部角色</h1>
        <p id="status" role="status"></p>
      </header>
      <ul>${CAST.map((c) => `
        <li><button type="button" data-id="${c.id}" disabled>
          <canvas width="300" height="400" aria-hidden="true"></canvas>
          <strong>${c.name}</strong><span>${c.title}</span>
          <span class="trim">${c.duty ? `<i style="background:${TRIM[c.duty]}"></i>${TRIM_NAME[c.duty]}` : '不穿法袍'}</span>
          <span class="error"></span>
        </button></li>`).join('')}</ul>
      <dialog aria-labelledby="who">
        <div class="stage"></div>
        <div class="bar"><strong id="who"></strong><span>左右拖曳或按方向鍵可轉動</span>
          <button type="button" class="button" id="close">關閉</button></div>
      </dialog>
    </main>`;
  const status = root.querySelector<HTMLElement>('#status')!;
  const dialog = root.querySelector('dialog')!;
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const quality: Quality = matchMedia('(max-width: 768px), (pointer: coarse)').matches ? 'lo' : 'hi';

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    status.textContent = '這台裝置無法建立 3D 畫面（WebGL2）。';
    return () => {};
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8d877b');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45; // 壓低到鑲邊看起來接近色碼
  const key = new THREE.DirectionalLight('#fff4e2', 0.7);
  key.position.set(1.5, 3, 3);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(32, 3 / 4, 0.1, 20);
  camera.position.set(0, 1.15, 3.6);
  camera.lookAt(0, 0.93, 0);

  async function pose(member: CastMember) {
    const model = await loadAvatar(member, quality);
    const clip = await loadClip(`${animPrefix(member.id)}idle_neutral_01`);
    const mixer = new THREE.AnimationMixer(model);
    mixer.clipAction(clip).setLoop(THREE.LoopPingPong, Infinity).play();
    mixer.setTime(0.5);
    return { model, mixer };
  }

  let viewerClosed = Promise.resolve();
  let gone = false;

  async function thumbnails() {
    let ok = 0;
    for (const [i, member] of CAST.entries()) {
      if (gone) return;
      status.textContent = `載入中：${i + 1}／${CAST.length}`;
      const button = root.querySelector<HTMLButtonElement>(`[data-id="${member.id}"]`)!;
      try {
        const { model } = await pose(member);
        await viewerClosed; // 檢視視窗與縮圖共用同一個渲染器
        if (gone) return disposeModel(model);
        renderer.setPixelRatio(1);
        renderer.setSize(300, 400, false);
        camera.aspect = 3 / 4;
        camera.updateProjectionMatrix();
        scene.add(model);
        renderer.render(scene, camera);
        button.querySelector('canvas')!.getContext('2d')!.drawImage(renderer.domElement, 0, 0, 300, 400);
        scene.remove(model);
        disposeModel(model);
        button.disabled = false;
        ok++;
      } catch (e) {
        console.error(member.id, e);
        button.querySelector('.error')!.textContent = `載入失敗：${e instanceof Error ? e.message : e}`;
      }
    }
    status.textContent = `已載入 ${ok}／${CAST.length} 個角色（${quality === 'lo' ? '手機版' : '電腦版'}模型）`;
  }

  async function view(member: CastMember) {
    let closed!: () => void;
    viewerClosed = new Promise((r) => (closed = r));
    root.querySelector('#who')!.textContent = `${member.name}，${member.title}`;
    stage.textContent = '載入中';
    dialog.showModal();
    const until = new Promise<void>((r) => dialog.addEventListener('close', () => r(), { once: true }));
    try {
      const { model, mixer } = await pose(member);
      if (dialog.open) {
        scene.add(model);
        stage.replaceChildren(renderer.domElement);
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let last = performance.now();
        const draw = (now: number) => {
          const { clientWidth: w, clientHeight: h } = stage;
          renderer.setPixelRatio(Math.min(devicePixelRatio, quality === 'lo' ? 1.5 : 2));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          if (!still) mixer.update(Math.min((now - last) / 1000, 0.1));
          last = now;
          renderer.render(scene, camera);
        };
        const drag = (e: PointerEvent) => { if (e.buttons) model.rotation.y += e.movementX * 0.01; };
        const turn = (e: KeyboardEvent) => {
          if (e.key === 'ArrowLeft') model.rotation.y -= 0.2;
          if (e.key === 'ArrowRight') model.rotation.y += 0.2;
        };
        stage.addEventListener('pointermove', drag);
        dialog.addEventListener('keydown', turn);
        renderer.setAnimationLoop(draw);
        await until;
        renderer.setAnimationLoop(null);
        stage.removeEventListener('pointermove', drag);
        dialog.removeEventListener('keydown', turn);
        scene.remove(model);
      }
      disposeModel(model);
    } catch (e) {
      stage.textContent = `載入失敗：${e instanceof Error ? e.message : e}`;
      await until;
    }
    closed();
  }

  root.querySelector('ul')!.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-id]')?.dataset.id;
    const member = CAST.find((c) => c.id === id);
    if (member && !dialog.open) void viewerClosed.then(() => view(member));
  });
  root.querySelector('#close')!.addEventListener('click', () => dialog.close());
  void thumbnails();

  return () => {
    gone = true;
    dialog.close();
    renderer.setAnimationLoop(null);
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
