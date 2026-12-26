// 首頁「參觀法庭」「參觀偵查庭」，也是開發用的檢查頁：坐滿人的刑事法庭或偵查庭。可切換鏡位與畫質、讓人物起立坐下說話，看 fps 與 draw calls。
import { PLACES, SEES } from '../engine/sight.ts';
import { homePosture, JUDGES } from '../engine/state.ts';
import type { RoleId } from '../engine/types.ts';
import { isMobile, LEVEL_NAME, levelsFor, type Level } from '../scene/quality.ts';
import type { SeatId } from '../scene/layout.ts';
import type { Casting } from '../scene/people.ts';
import { Rig } from '../scene/rig.ts';
import type { ShotId } from '../scene/shots.ts';

/** 刑事法庭、地檢署偵查庭（P12a） */
const SHOT_NAME: Partial<Record<ShotId, string>> = {
  bench: '審判長視角', judges: '法檯', gallery: '旁聽席全景', defense: '辯護人與被告', witness: '應訊台',
  prosecutor: '檢察官', defender: '辯護人', defendant: '被告', victim: '訴訟參與人',
  testimony: '證人與特約通譯', clerk: '書記官', interpreter: '庭內通譯', judgeLeft: '左邊的法官', judgeRight: '右邊的法官', presiding: '審判長', bailiff: '法警', audience: '旁聽人',
  room: '審查庭全景', desk: '辦公桌', deskLeft: '桌前左邊', deskRight: '桌前右邊',
  inqWall: '檢察官和標誌', inquiry: '檢察官的位子看出去', inqProsecutor: '檢察官', inqClerk: '書記官', inqDefendant: '被告', inqDefender: '辯護人',
  exhibit: '證物桌', screen: '牆上的螢幕', crowd: '旁聽席近景', benchTop: '法檯桌面', deskTop: '書桌桌面',
};

/** 開場的人與座位；旁聽人沒有座位代號 */
export const COURT_CAST: [RoleId, SeatId?][] = [
  ['presiding', 'presiding'], ['judge_a', 'judgeLeft'], ['judge_b', 'judgeRight'], ['clerk', 'clerk'], ['interpreter', 'interpreter'],
  ['prosecutor', 'prosecutor'], ['defender', 'defender'], ['defendant', 'defendant'], ['daughter', 'participant'],
  ['witness_ruan', 'witness'], ['interp_vi', 'specialInterpreter'], ['bailiff', 'bailiff'],
  ['citizen_1'], ['citizen_2'], ['citizen_3'], ['citizen_4'], ['citizen_5'], ['citizen_6'],
];
/** 偵查庭：雙方都坐在自己的位子上 */
const INQUIRY_CAST: [RoleId, SeatId?][] = [['prosecutor_inv', 'inqProsecutor'], ['clerk_inv', 'inqClerk'], ['defendant', 'inqDefendant'], ['defender', 'inqDefender'], ['bailiff', 'inqBailiff']];
const PLACE = {
  court: { title: '刑事法庭', cast: COURT_CAST, shots: PLACES.court!.cams, first: 'gallery', other: ['#dev-inquiry', '參觀偵查庭'] },
  inquiry: { title: '偵查庭', cast: INQUIRY_CAST, shots: ['inqWall', 'inquiry', 'inqProsecutor', 'inqClerk', 'inqDefendant', 'inqDefender'], first: 'inqWall', other: ['#dev-court', '參觀法庭'] },
} satisfies Record<string, { title: string; cast: [RoleId, SeatId?][]; shots: readonly ShotId[]; first: ShotId; other: [string, string] }>;
/** 按「換證人」才進場 */
const NEXT_WITNESS = 'witness_cai';

/** 回傳離開這一頁時要呼叫的清理函式 */
export function showCourt(root: HTMLElement, where: keyof typeof PLACE = 'court'): () => void {
  const { title, cast, first, other } = PLACE[where], shots: readonly ShotId[] = PLACE[where].shots, inCourt = where === 'court';
  const mobile = isMobile();
  root.innerHTML = `
    <main class="court">
      <h1 class="hidden">${title}</h1>
      <div class="view"></div>
      <p class="stats"><span id="load" role="status"><span id="textures">貼圖載入中</span>　<span id="people">人物載入中</span></span><span id="stats"></span></p>
      <div class="panel">
        <div class="tools">
          <a class="button" href="#home">回首頁</a>
          <a class="button" href="${other[0]}">${other[1]}</a>
          <label>畫質<select id="quality">
            <option value="auto">自動</option>
            ${levelsFor(mobile).map((l) => `<option value="${l}">${LEVEL_NAME[l]}</option>`).join('')}
          </select></label>
        </div>
        <div class="shots" role="group" aria-label="測試動作">
          <button type="button" id="stand" disabled>全體起立</button>
          <button type="button" id="sit" disabled>全體坐下</button>
          <button type="button" id="talk" disabled>說話三秒</button>
          <button type="button" id="swap" disabled${inCourt ? '' : ' style="display:none"'}>換證人</button>
        </div>
        <div class="shots" role="group" aria-label="鏡位">${shots.map((id, i) => `
          <button type="button" data-shot="${id}" aria-pressed="false">${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}${SHOT_NAME[id]}</button>`).join('')}
        </div>
      </div>
    </main>`;
  const load = root.querySelector<HTMLElement>('#load')!;
  const textures = root.querySelector<HTMLElement>('#textures')!;
  const crowd = root.querySelector<HTMLElement>('#people')!;
  const stats = root.querySelector<HTMLElement>('#stats')!;

  let rig: Rig;
  try {
    rig = new Rig(root.querySelector<HTMLElement>('.view')!, first, mobile, [where]);
    if (!inCourt) rig.people.eyes = undefined; // 沒有玩家，不必看著誰
  } catch (e) {
    console.error(e);
    load.textContent = '這台裝置無法建立 3D 畫面（WebGL2）。';
    return () => {};
  }
  const { stage, people, materials } = rig;

  let gone = false;
  const tests = ['stand', 'sit', 'talk', 'swap'].map((id) => root.querySelector<HTMLButtonElement>(`#${id}`)!);
  const [stand, sit, talk, swap] = tests as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
  let swapped = false;
  const all = (up: boolean) => {
    for (const [id, seat] of [...cast, ...(inCourt ? [[NEXT_WITNESS, 'witness'] as const] : [])]) if (!JUDGES.includes(id)) people.pose(id, up ? 'stand' : homePosture(seat), Math.random() * 0.4);
  };
  stand.addEventListener('click', () => all(true));
  sit.addEventListener('click', () => all(false));
  talk.addEventListener('click', () => {
    const cam = stage.current;
    const id = cam === 'audience' ? 'citizen_1' : people.occupant(SEES[cam][0] ?? 'presiding');
    if (id) people.talk(id, 3000);
  });
  swap.addEventListener('click', () => {
    swapped = !swapped;
    people.hurry(() => true);
    if (swapped) {
      people.exit('witness_ruan', 'public');
      people.exit('interp_vi', 'public');
      people.enter(NEXT_WITNESS, 'public', 'witness');
    } else {
      people.exit(NEXT_WITNESS, 'public');
      people.enter('witness_ruan', 'public', 'witness');
      people.enter('interp_vi', 'public', 'specialInterpreter');
    }
    swap.textContent = swapped ? '換回原證人' : '換證人';
  });
  const pictures = materials.ready.then(({ ok, total }) => { textures.textContent = `貼圖 ${ok}／${total}`; });
  const list = [...cast.map(([id, seat]): Casting => ({ id, kinds: [seat ? 'table' : 'chair'] })), ...(inCourt ? [{ id: NEXT_WITNESS, kinds: ['table'] } satisfies Casting] : [])];
  const persons = people.load(list, mobile ? 'lo' : 'hi', (done, total) => { crowd.textContent = `人物 ${done}／${total}`; })
    .then((ok) => {
      if (gone) return;
      for (const [id, seat] of cast) people.put(id, seat);
      if (ok < list.length) crowd.textContent = `人物 ${ok}／${list.length}，有人載入失敗`;
      for (const b of tests) b.disabled = false;
    }, (e: unknown) => {
      console.error(e);
      crowd.textContent = '人物載入失敗';
    });
  void Promise.all([pictures, persons]).then(() => { if (!gone) stage.startMeasuring(); });

  if (import.meta.env.DEV) Object.assign(window, { court: rig }); // 檢查用
  stage.onStats = (s) => {
    stats.textContent = `${Math.round(s.fps)} fps　draw calls ${s.calls}　三角形 ${Math.round(s.triangles / 1000)}k　畫質：${s.auto ? '自動，' : ''}${LEVEL_NAME[s.level]}`;
  };

  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-shot]')];
  function go(id: ShotId) {
    stage.goTo(id);
    if (!inCourt) people.hide('prosecutor_inv', id === 'inquiry'); // 從他的位子看出去，不要拍到他的後腦勺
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
    const id = /^[1-9]$/.test(e.key) ? shots[Number(e.key) - 1] : undefined;
    if (id && !e.ctrlKey && !e.metaKey && !e.altKey) go(id);
  };
  addEventListener('keydown', key);
  go(first);

  return () => {
    gone = true;
    removeEventListener('keydown', key);
    rig.dispose();
  };
}
