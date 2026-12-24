// 開發用：空的刑事法庭，可切換鏡位與畫質，看 fps 與 draw calls。
import { createCourt } from '../scene/court.ts';
import { createMaterials } from '../scene/materials.ts';
import { isMobile, LEVEL_NAME, levelsFor, type Level } from '../scene/quality.ts';
import { SHOT_IDS, SHOTS, type ShotId } from '../scene/shots.ts';
import { Stage } from '../scene/stage.ts';

const SHOT_NAME: Record<ShotId, string> = {
  bench: '審判長視角', judges: '法檯', gallery: '旁聽席全景', defense: '辯護人與被告', witness: '應訊台',
  prosecutor: '檢察官', defender: '辯護人', defendant: '被告', victim: '訴訟參與人',
};

/** 回傳離開這一頁時要呼叫的清理函式 */
export function showCourt(root: HTMLElement): () => void {
  const mobile = isMobile();
  root.innerHTML = `
    <main class="court">
      <h1 class="hidden">刑事法庭</h1>
      <div class="view"></div>
      <p class="stats"><span id="load" role="status">貼圖載入中</span><span id="stats"></span></p>
      <div class="panel">
        <div class="tools">
          <a class="button" href="#home">回首頁</a>
          <label>畫質<select id="quality">
            <option value="auto">自動</option>
            ${levelsFor(mobile).map((l) => `<option value="${l}">${LEVEL_NAME[l]}</option>`).join('')}
          </select></label>
        </div>
        <div class="shots" role="group" aria-label="鏡位">${SHOT_IDS.map((id, i) => `
          <button type="button" data-shot="${id}" aria-pressed="false"><kbd>${i + 1}</kbd>${SHOT_NAME[id]}</button>`).join('')}
        </div>
      </div>
    </main>`;
  const load = root.querySelector<HTMLElement>('#load')!;
  const stats = root.querySelector<HTMLElement>('#stats')!;

  let stage: Stage;
  try {
    stage = new Stage(root.querySelector<HTMLElement>('.view')!, 'gallery', mobile);
  } catch (e) {
    console.error(e);
    load.textContent = '這台裝置無法建立 3D 畫面（WebGL2）。';
    return () => {};
  }
  const materials = createMaterials(mobile ? 'lo' : 'hi', Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
  const court = createCourt(materials);
  stage.scene.add(court.group);

  let gone = false;
  void materials.ready.then(({ ok, total }) => {
    if (gone) return;
    load.textContent = `貼圖 ${ok}／${total}`;
    stage.startMeasuring();
  });

  const [x, y, z] = SHOTS.bench.from;
  stage.onFrame = () => {
    // 離開法檯時，等鏡頭越過桌子才把椅子與名牌放回來
    const c = stage.camera.position;
    court.hidePresiding(stage.current === 'bench' || Math.hypot(c.x - x, c.y - y, c.z - z) < 2.6);
  };
  stage.onStats = (s) => {
    stats.textContent = `${Math.round(s.fps)} fps　draw calls ${s.calls}　三角形 ${Math.round(s.triangles / 1000)}k　畫質：${s.auto ? '自動，' : ''}${LEVEL_NAME[s.level]}`;
  };

  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-shot]')];
  function go(id: ShotId) {
    stage.goTo(id);
    for (const b of buttons) {
      const on = b.dataset.shot === id;
      b.setAttribute('aria-pressed', String(on));
      if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }
  for (const b of buttons) b.addEventListener('click', () => go(b.dataset.shot as ShotId));
  const select = root.querySelector<HTMLSelectElement>('#quality')!;
  select.addEventListener('change', () => stage.setQuality(select.value as Level | 'auto'));
  const key = (e: KeyboardEvent) => {
    const id = SHOT_IDS[Number(e.key) - 1];
    if (id && !e.ctrlKey && !e.metaKey && !e.altKey) go(id);
  };
  addEventListener('keydown', key);
  go('gallery');

  return () => {
    gone = true;
    removeEventListener('keydown', key);
    court.dispose();
    materials.dispose();
    stage.dispose();
  };
}
