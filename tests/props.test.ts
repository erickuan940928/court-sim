// 物件（ENGINE G7、G8 第 23 點，P7b）：手上、桌上、螢幕上的東西
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import * as demo from '../src/content/demo.ts';
import { BOOK } from '../src/content/story.ts';
import { Book, next, start, type Step, type Story } from '../src/engine/engine.ts';
import { Saves } from '../src/engine/save.ts';
import type { Node, StageCue } from '../src/engine/types.ts';
import { Arms } from '../src/scene/props.ts';
import { checkThings } from '../tools/story-rules.ts';
import { play, toEnd } from './routes.ts';

/** 依序做幾格 stage，回傳每一格的 view */
function views(...list: (Partial<Node> & { stage: StageCue[] })[]) {
  const nodes = [{ id: 'T.0', scene: 'court', cam: 'bench', step: '測試', text: '開始', next: 'T.1' }, ...list.map((n, i) => ({ id: `T.${i + 1}`, text: '下一格', next: i + 1 < list.length ? `T.${i + 2}` : 'END', ...n }))] as Node[];
  const story: Story = { chapter: { ...demo.chapter, id: 'T', start: 'T.0', audience: 2, cast: { defendant: 'defendant', prosecutor: 'prosecutor' } }, nodes, docs: [] };
  const book = new Book([story]);
  const steps: Step[] = [start(book, 'T')];
  for (const _ of list) steps.push(next(book, steps.at(-1)!.game));
  return steps.slice(1).map((s) => s.game.state.view);
}
const cuffs = { hold: 'cuffs', who: 'defendant' } as const;
const wrench = { lay: 'wrench', at: 'exhibit' } as const;

describe('物件', () => {
  it('戴上、解開；沒有拿東西的人也能寫解開', () => {
    const [a, b, c] = views({ stage: [cuffs] }, { stage: [{ hold: null, who: 'defendant' }] }, { stage: [{ hold: null, who: 'prosecutor' }, { lay: null, at: 'exhibit' }, { screen: null }] });
    expect(a!.held).toEqual({ defendant: 'cuffs' });
    expect(b!.held).toEqual({});
    expect(c!).toMatchObject({ held: {}, items: {} });
  });
  it('離場、重新出現、換旁聽人數，手上的東西就沒了；進門後再戴就有', () => {
    const gone = (...stage: StageCue[]) => views({ stage: [cuffs, { hold: 'phone', who: 'citizen_2' }] }, { fade: true, stage })[1]!.held;
    expect(gone()).toEqual({ defendant: 'cuffs', citizen_2: 'phone' });
    expect(gone({ exit: 'defendant', door: 'custody' })).toEqual({ citizen_2: 'phone' });
    expect(gone({ remove: 'defendant' })).toEqual({ citizen_2: 'phone' });
    expect(gone({ put: 'defendant', seat: 'defendant' })).toEqual({ citizen_2: 'phone' });
    expect(gone({ enter: 'defendant', door: 'custody', seat: 'defendant' }, cuffs)).toEqual({ defendant: 'cuffs', citizen_2: 'phone' });
    expect(gone({ audience: 2 })).toEqual({ defendant: 'cuffs' });
    expect(gone({ clear: true })).toEqual({});
  });
  it('同一個地方只放一樣；有 fade 的格先收乾淨再擺', () => {
    const [a, b, c, d] = views({ stage: [wrench, { screen: 'plan' }] }, { stage: [{ lay: 'coat', at: 'exhibit' }] }, { fade: true, stage: [{ lay: 'judgment', at: 'bench' }] }, { fade: true, stage: [] });
    expect(a!).toMatchObject({ items: { exhibit: 'wrench' }, screen: 'plan' });
    expect(b!).toMatchObject({ items: { exhibit: 'coat' }, screen: 'plan' });
    expect(c!.items).toEqual({ bench: 'judgment' });
    expect(c!.screen).toBeUndefined();
    expect(d!.items).toEqual({});
  });
  it('舉手機的人：制止就收起來，不管他就一直舉到中午休庭', () => {
    const film = (pick: string) => play('J3', { 'ruan.110': pick }).filter((s) => s.game.state.view.held.citizen_2 === 'phone').map((s) => s.node!.id);
    expect(film('stop')).toEqual(['J3.ruan.110', 'J3.ruan.120']);
    const long = film('skip');
    const all = play('J3', { 'ruan.110': 'skip' }).map((s) => s.node?.id);
    expect(long).toEqual(all.slice(all.indexOf('J3.ruan.110'), all.indexOf('J3.noon.020')));
  });
  it('第四章：下一項證據開始時，前一項已經收走', () => {
    const seen = play('J4').filter((s) => s.node?.id.startsWith('J4.exh.')).map((s) => s.game.state.view);
    const at = seen.map((v) => [v.items.exhibit, v.screen].filter(Boolean));
    expect(Math.max(...at.map((x) => x.length))).toBe(1);
    expect(at.flat()).toEqual(expect.arrayContaining(['plan', 'wrench', 'cctv', 'coat', 'talk', 'policy', 'receipt', 'calls']));
  });
  it('換一章重新開始', () => {
    const [last] = play('J3').slice(-1);
    last!.game.state.view.held = { defendant: 'cuffs' };
    last!.game.state.view.screen = 'plan';
    expect(start(BOOK, 'J4', { carry: last!.game.state }).game.state.view).toMatchObject({ held: {} });
    expect(start(BOOK, 'J4', { carry: last!.game.state }).game.state.view.screen).toBeUndefined();
  });
  it('P7 的存檔沒有這幾欄，讀進來補成空的；有的話原樣讀回', () => {
    const box = new Map<string, string>();
    const saves = new Saves(() => ({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => void box.set(k, v), removeItem: (k) => void box.delete(k) }), BOOK);
    const step = play('J3').find((s) => s.node?.id === 'J3.open.120')!;
    saves.save(step.game);
    expect(saves.load().ok!.state.view).toEqual(step.game.state.view);
    expect(step.game.state.view.held).toEqual({ defendant: 'cuffs' });
    const old = structuredClone(step.game);
    for (const k of ['held', 'items', 'screen'] as const) delete (old.state.view as Partial<typeof old.state.view>)[k];
    saves.save(old);
    expect(saves.load().ok!.state.view).toMatchObject({ held: {}, items: {} });
  });
});

describe('物件的檢查', () => {
  const problems = (id: string, edit: (step: Step) => void) => {
    const step = structuredClone(play(id.split('.')[0]!).find((s) => s.node?.id === id)!);
    const out: string[] = [];
    edit(step);
    checkThings(step, step.node!, (_, what) => out.push(what));
    return out.join();
  };
  it('原本的沒有問題', () => { for (const id of ['J3.open.120', 'J3.open.140', 'J4.exh.124']) expect(problems(id, () => {})).toBe(''); });
  it('拿東西的人不在場、沒有地方放、鏡位拍不到東西', () => {
    expect(problems('J3.open.120', (s) => { s.game.state.view.held.expert_qiu = 'paper'; })).toContain('不在場');
    expect(problems('J3.open.120', (s) => { s.game.state.view.items.desk = 'files'; })).toContain('沒有可以放東西的 desk');
    expect(problems('J4.exh.124', (s) => { s.game.state.view.items = {}; })).toContain('拍不到東西');
    expect(problems('J4.exh.124', (s) => { s.game.state.view.cam = 'screen'; delete s.game.state.view.screen; })).toContain('關著的螢幕');
    expect(problems('J3.open.120', (s) => { s.game.state.view.cam = 'crowd'; s.game.state.view.posture = { defendant: 'sit' }; })).toContain('拍不到旁聽人');
  });
  it('文字寫了手銬、結文，手上要對得起來', () => {
    expect(problems('J3.open.120', (s) => { s.game.state.view.held = {}; })).toContain('手上沒有');
    expect(problems('J3.open.140', (s) => { s.game.state.view.held.defendant = 'cuffs'; })).toContain('還戴著');
    expect(problems('J3.cai.020', (s) => { s.game.state.view.held = {}; })).toContain('沒有紙');
  });
  it('外套被排除的路線，外套不會出現', () => {
    const seen = (picks: object) => toEnd(picks as Record<string, string>).some((s) => s.game.state.view.items.exhibit === 'coat');
    expect(seen({})).toBe(true);
    expect(seen({ 'J2.rule.120': 'weighOut' })).toBe(false);
  });
});

it('手臂的四根骨頭都在還原名單裡；到位後手腕就在指定的地方', () => {
  const root = new THREE.Group();
  for (const [s, x] of [['L', 0.2], ['R', -0.2]] as const) {
    const bones = ['UpperArm', 'Forearm', 'Hand', 'Finger2'].map((n) => Object.assign(new THREE.Object3D(), { name: `Bip01_${s}_${n}` }));
    bones[0]!.position.set(x, 1.4, 0);
    for (let i = 1; i < 4; i++) { bones[i]!.position.set(0, -0.28, 0.02); bones[i - 1]!.add(bones[i]!); }
    root.add(bones[0]!);
  }
  const arms = new Arms(root);
  expect(arms.layers.map((b) => b.name)).toEqual(['Bip01_L_UpperArm', 'Bip01_L_Forearm', 'Bip01_R_UpperArm', 'Bip01_R_Forearm']);
  arms.update({ L: [0.09, 1.1, 0.3], R: [-0.09, 1.1, 0.3] }, 0);
  const { L, R } = arms.points().wrists;
  expect(L.distanceTo(new THREE.Vector3(0.09, 1.1, 0.3))).toBeLessThan(0.001);
  expect(R.distanceTo(new THREE.Vector3(-0.09, 1.1, 0.3))).toBeLessThan(0.001);
});
