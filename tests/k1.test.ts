import { describe, expect, it } from 'vitest';
import { person } from '../src/content/names.ts';
import { BOOK } from '../src/content/story.ts';
import { chapterAfter, resume, start } from '../src/engine/engine.ts';
import { Saves } from '../src/engine/save.ts';
import { citizen, endOf, mine, play, three, via } from './routes.ts';

const k1 = (steps: ReturnType<typeof play>) => endOf(steps).f.k1 as Record<string, unknown>;
const memory = () => {
  const data = new Map<string, string>();
  return new Saves(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }), BOOK);
};

describe('選任章的固定路線', () => {
  it('全對', () => {
    const steps = play('K1', {}, citizen());
    expect(mine(steps)).toEqual({ errors: [], flaws: 0 });
    expect(k1(steps)).toMatchObject({ used: 'one', brief: 'full', web: 'no', five: true });
  });
  it('該排除沒排除：辯護人用自己的名額補救', () => {
    const steps = play('K1', { 'ask.080': 'keep', 'ask.340': 'traffic', 'ask.430': 'keep' }, citizen());
    expect(mine(steps).errors).toEqual(['ERR_SELECTION', 'ERR_SELECTION']);
    expect(via(steps)).toEqual(expect.arrayContaining(['K1.strike.050', 'K1.strike.052', 'K1.strike.054', 'K1.strike.056']));
    expect(k1(steps).used).toBe('some');
  });
  it('說了證據', () => {
    const steps = play('K1', { 'brief.020': 'evidence' }, citizen());
    expect(mine(steps).errors).toEqual(['ERR_PREJUDICE']);
    expect(via(steps)).toContain('K1.brief.036');
  });
  it('07 號、28 號舉手，宣誓時八個人都舉手，手上沒有紙', () => {
    const steps = play('K1');
    const sets = steps.filter((s) => s.node).map((s) => ({ id: s.node!.id, scene: s.game.state.view.scene, up: Object.entries(s.game.state.view.held).filter(([, v]) => v === 'oath').map(([k]) => k) }));
    const hall = new Set(sets.filter((s) => s.scene === 'selection').flatMap((s) => s.up));
    expect([...hall]).toEqual(expect.arrayContaining(['candidate_07', 'candidate_28']));
    expect(sets.some((s) => s.scene === 'courtCitizen' && s.up.length === 8)).toBe(true);
    expect(sets.at(-1)!.up).toEqual([]);
  });
  it('候選人只叫號碼', () => expect(person('candidate_07')).toMatchObject({ plate: '07 號', title: '候選國民法官', record: '07 號' }));
});

describe('兩條路線的章節', () => {
  const after = (id: string, carry?: ReturnType<typeof citizen>) => chapterAfter(BOOK, play(id, {}, carry).at(-1)!.game);
  it('第二章的下一章看決定走哪條路線', () => {
    const game = play('J2').at(-1)!.game;
    expect(chapterAfter(BOOK, { ...game, state: citizen() })).toEqual({ chapter: BOOK.story('K1').chapter, go: '下一章：第三章　選任國民法官' });
    expect(chapterAfter(BOOK, { ...game, state: three() })).toEqual({ chapter: BOOK.story('J3').chapter, go: '下一章：第三章　審判：證人' });
  });
  it('選任章之後是第四到第七章，第七章是最後一章', () => {
    expect(after('K1', citizen())?.go).toBe('下一章：第四章　開審與證據');
    expect(after('K2')?.go).toBe('下一章：第五章　審判：證人');
    expect(after('K3')?.go).toBe('下一章：第六章　鑑定與辯論');
    expect(after('K4')?.go).toBe('下一章：第七章　評議與判決');
    expect(after('K5')).toBeUndefined();
  });
  it('改玩三位法官的路線，從第二章的結果開始，不帶選任章的紀錄', () => {
    const saves = memory();
    saves.saveResult(play('J2').at(-1)!.game);
    const own = saves.begin('K1', true).game.state;
    expect(own.route).toBe('citizen');
    saves.saveResult(play('K1', {}, own).at(-1)!.game);
    const { state } = saves.begin('J3', true).game;
    expect(state.route).toBe('ordinary');
    expect(state.f.k1).toBeUndefined();
    expect(state.choices.some((c) => c.node.startsWith('K1.'))).toBe(false);
    expect(state.choices.some((c) => c.node.startsWith('J2.'))).toBe(true);
  });
  it('三位法官的章節照舊一章接一章，也不會提議走選任章', () => {
    expect(after('J3', three())?.chapter.id).toBe('J4');
    expect(after('J1')?.chapter.id).toBe('J2');
  });
  it('沒玩過前面、或第二章選了三位法官，直接進選任章都是國民法官路線', () => {
    expect(memory().begin('K1').game.state.route).toBe('citizen');
    expect(start(BOOK, 'K1', { carry: three() }).game.state.route).toBe('citizen');
  });
  it('存檔讀回來一樣', () => {
    for (const step of play('K1', {}, citizen()).filter((s) => s.node)) {
      const saves = memory();
      saves.save(step.game);
      expect(resume(BOOK, saves.load().ok!).game.state.view).toEqual(step.game.state.view);
    }
  });
});
