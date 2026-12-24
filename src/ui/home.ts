export const DISCLAIMER = '本遊戲為教學模擬，案件純屬虛構，不是法律意見。';

export function showHome(root: HTMLElement) {
  root.innerHTML = `
    <main class="home">
      <h1>刑事法庭模擬器</h1>
      <p>目前是開發版，可以參觀坐滿人的刑事法庭，還不能開始遊戲。</p>
      <p id="gl"></p>
      <a class="button" href="#dev-court">參觀刑事法庭</a>
      <a class="button" href="#dev-cast">查看全部角色</a>
      <p class="note">${DISCLAIMER}</p>
      <details class="note">
        <summary>製作名單與授權</summary>
        <p>人物模型與動作：Microsoft Rocketbox，MIT 授權，Copyright (c) 2020 Microsoft。</p>
        <p>法庭貼圖：Poly Haven，CC0。</p>
        <pre id="license"></pre>
      </details>
    </main>`;
  const gl = document.createElement('canvas').getContext('webgl2');
  root.querySelector('#gl')!.textContent = gl
    ? '這台裝置支援 3D 畫面（WebGL2）。'
    : '這台裝置不支援 WebGL2，之後的 3D 畫面無法顯示。請更新瀏覽器或換一台裝置。';
  root.querySelector('details')!.addEventListener('toggle', async () => {
    const pre = root.querySelector('#license')!;
    if (pre.textContent) return;
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}models/LICENSE-Rocketbox.md`);
      if (!r.ok) throw new Error(String(r.status));
      pre.textContent = await r.text();
    } catch {
      pre.textContent = '授權全文暫時無法載入，檔案位於 models/LICENSE-Rocketbox.md。';
    }
  });
}
