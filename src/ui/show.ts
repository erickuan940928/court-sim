// 把引擎的 view 和過場演成 3D（ENGINE G8）。只照引擎的輸出擺，不決定劇情。
import { BOOK } from '../content/story.ts';
import { rolesIn, scenesIn, type Cue, type Step } from '../engine/engine.ts';
import { SEES } from '../engine/sight.ts';
import type { View } from '../engine/state.ts';
import type { RoleId } from '../engine/types.ts';
import { kindOf, type Casting } from '../scene/people.ts';
import { isMobile } from '../scene/quality.ts';
import { Rig } from '../scene/rig.ts';
import type { Show, ShowMaker } from './play.ts';

const FADE_MS = 300;
const roles = (bag: object) => Object.keys(bag) as RoleId[];

export const makeShow: ShowMaker = async (view, settings, first, progress) => {
  const story = BOOK.story(first.game.chapter);
  // 每個人在這一章坐過哪些位子：面前有桌子和沒有桌子的坐姿不同，有用到的動作都要載
  const seats = (id: RoleId) => [story.chapter.cast[id], ...story.nodes.flatMap((n) => (n.stage ?? []).flatMap((c) => (('put' in c && c.put === id) || ('enter' in c && c.enter === id) ? [c.seat] : [])))].filter((s) => s !== undefined);
  const cast = rolesIn(story).map((id): Casting => ({ id, kinds: seats(id).length ? [...new Set(seats(id).map(kindOf))] : ['chair'] }));
  const mobile = isMobile();
  const host = document.createElement('div');
  view.prepend(host);
  const veil = view.querySelector<HTMLElement>('.veil')!;
  const rig = new Rig(host, first.game.state.view.cam, mobile, scenesIn(story));
  rig.solo(story.chapter.case === 'card'); // 這個案件只有一位法官
  const { stage, people } = rig;
  const old = settings.onChange;
  let quality: string | undefined;
  settings.onChange = () => {
    old();
    if (quality !== settings.value.quality) stage.setQuality(quality = settings.value.quality);
  };
  stage.calm = () => settings.calm;
  settings.onChange();
  if (import.meta.env.DEV) Object.assign(window, { court: rig }); // 檢查用

  let persons = 0;
  const count = () => progress(`場景準備中　人物 ${persons}／${cast.length}`);
  count();
  const [ok, pictures] = await Promise.all([people.load(cast, mobile ? 'lo' : 'hi', (done) => { persons = done; count(); }), rig.materials.ready]);
  // 還沒輪到的場景先編譯好材質，換場景時才不會卡住
  stage.renderer.compile(stage.scene, stage.camera);
  stage.startMeasuring();

  /** 全黑時要做的事；被下一步打斷時會立刻做完 */
  let dark: { timer: ReturnType<typeof setTimeout>; run: () => void } | undefined;
  const flush = () => {
    if (!dark) return;
    clearTimeout(dark.timer);
    const { run } = dark;
    dark = undefined;
    run();
    veil.classList.remove('on');
  };

  /** 直接擺成 v 的樣子。skip 的人等一下要走路 */
  function arrange(v: View, skip: ReadonlySet<string> = new Set()) {
    for (const { id } of cast as { id: RoleId }[]) {
      if (skip.has(id)) continue;
      const posture = v.posture[id];
      if (posture) people.put(id, v.seats[id], posture);
      else people.remove(id);
      people.mood(id, v.mood[id] ?? 'neutral');
    }
  }
  /** 手上、桌上、螢幕上的東西，和現在的比對。要在人就位之前做，換場時手才會直接到位 */
  function furnish(v: View) {
    for (const { id } of cast as { id: RoleId }[]) people.hold(id, v.held[id]);
    rig.lay(v.items, v.screen, v.record);
  }
  function speak({ node }: Step) {
    if (node?.who && node.text && !node.voice) people.talk(node.who, Math.max(1000, [...node.text].length * 160));
    else people.hush();
  }
  /** 走路、敲槌、點頭 */
  function act(cues: Cue[], darkness: boolean): number {
    let delay = 0;
    for (const c of cues) {
      if ('enter' in c) people.enter(c.enter, c.door, c.seat);
      else if ('exit' in c) people.exit(c.exit, c.door);
      else if ('gavel' in c) delay = rig.gavel(c.gavel);
      else if ('gesture' in c) people.perform(c.who, c.gesture);
      else if (darkness) continue; // 全黑時已經擺好
      else if ('put' in c) people.put(c.put, c.seat);
      else if ('remove' in c) people.remove(c.remove);
    }
    return delay;
  }

  const show: Show = {
    warning: ok < cast.length ? '有些人物沒有載入，劇情可以照常進行。' : pictures.ok < pictures.total ? '有些貼圖沒有載入，劇情可以照常進行。' : undefined,
    restore(step) {
      const v = step.game.state.view;
      rig.enter(v.scene, v.light, v.date);
      furnish(v);
      arrange(v);
      stage.goTo(v.cam, true);
      stage.makeRoom(Boolean(step.node?.choices), true);
      speak(step);
    },
    perform(step) {
      flush();
      const v = step.game.state.view;
      if (step.fade) {
        const run = () => {
          rig.enter(v.scene, v.light, v.date);
          furnish(v);
          arrange(v, new Set(step.cues.flatMap((c) => ('enter' in c ? [c.enter] : 'exit' in c ? [c.exit] : []))));
          act(step.cues, true);
          stage.goTo(v.cam, true);
          stage.makeRoom(Boolean(step.node?.choices), true);
          speak(step);
        };
        people.hush();
        if (settings.calm) { run(); return; }
        veil.classList.add('on');
        dark = { timer: setTimeout(flush, FADE_MS), run };
        return;
      }
      rig.enter(v.scene, v.light, v.date);
      // 上一格還在走的人：要拍他或輪到他說話，就直接到定位，鏡頭也直接切
      const cut = people.hurry((id, seat) => id === step.node?.who || (seat !== undefined && SEES[v.cam].includes(seat)));
      furnish(v);
      const delay = act(step.cues, false);
      const together = step.cues.some((c) => 'all' in c);
      for (const id of roles(v.posture)) people.pose(id, v.posture[id]!, together ? delay + Math.random() * 0.4 : 0);
      for (const id of roles(v.posture)) people.mood(id, v.mood[id] ?? 'neutral');
      if (cut || stage.current !== v.cam) stage.goTo(v.cam, cut);
      stage.makeRoom(Boolean(step.node?.choices), cut);
      speak(step);
    },
    dispose() {
      if (dark) clearTimeout(dark.timer);
      settings.onChange = old;
      rig.dispose();
      host.remove();
    },
  };
  return show;
};
