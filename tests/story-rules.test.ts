import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as demo from '../src/content/demo.ts';
import { Book, type Story } from '../src/engine/engine.ts';
import type { Node } from '../src/engine/types.ts';
import { articleName, LAW_NAMES, lawName, lawProblem, NOTE_NAMES, type LawText } from '../src/rules/law.ts';
import { checkStory } from '../tools/story-rules.ts';

const law = JSON.parse(fs.readFileSync(new URL('../src/rules/law-text.json', import.meta.url), 'utf8')) as LawText;
const codes = new Set(['ERR_CLOCK']);
/** 把示範劇情改壞一個地方，回傳檢查結果 */
function broken(edit: (find: (id: string) => Node, story: Story) => void): string {
  const story = structuredClone({ chapter: demo.chapter, nodes: demo.nodes, docs: demo.docs });
  edit((id) => story.nodes.find((n) => n.id === id)!, story);
  return checkStory(new Book([story]), law, codes).map((p) => `${p.where} ${p.what}`).join('\n');
}

describe('劇本檢查', () => {
  it('示範劇情沒有問題', () => expect(broken(() => {})).toBe(''));
  it('指到不存在的格', () => {
    expect(broken((n) => { n('D.open.010').next = 'D.nope'; })).toContain('D.open.010 指到不存在的格：D.nope');
    expect(broken((n) => { n('D.end.038').branch![0]!.to = 'D.nope'; })).toContain('指到不存在的格');
    expect(broken((n) => { Object.assign(n('D.ev.100').widget!, { late: 'nope' }); })).toContain('late 指的選項不存在');
  });
  it('違法的選項沒有 err；其他評價寫了 err；代碼不存在', () => {
    expect(broken((n) => { n('D.open.030').choices![1]!.verdict = 'illegal'; })).toContain('違法的選項要寫 err');
    expect(broken((n) => { n('D.open.030').choices![1]!.err = 'ERR_CLOCK'; })).toContain('不能寫 err');
    expect(broken((n) => { Object.assign(n('D.open.030').choices![1]!, { verdict: 'illegal', err: 'ERR_NOPE' }); })).toContain('沒有這個代碼');
  });
  it('條號不存在：條、項、款、格式', () => {
    for (const ref of ['刑訴§9999', '刑訴§94Ⅸ', '刑訴§166Ⅱ⑨', '刑訴94', '民法§1']) expect(broken((n) => { n('D.case.020').law = [ref]; }), ref).toContain(ref);
  });
  it('簡體字、禁用詞、太長', () => {
    expect(broken((n) => { n('D.case.020').text = '审判长'; })).toContain('簡體字');
    expect(broken((n) => { n('D.open.030').choices![0]!.why = '這個證據无效'; })).toContain('簡體字');
    expect(broken((n) => { n('D.case.020').text = '字'.repeat(61); })).toContain('超過 60 字');
    expect(broken((n) => { n('D.open.030').choices![0]!.text = '字'.repeat(41); })).toContain('超過 40 字');
  });
  it('走不到的格、出不去的迴圈、永遠不成立的條件', () => {
    expect(broken((_, s) => { s.nodes.push({ id: 'D.lost', text: '沒人來', next: 'END' }); })).toContain('D.lost 走不到這一格');
    expect(broken((n) => { n('D.end.040').next = 'D.end.040'; })).toContain('D.end.040 從這一格走不到 END');
    expect(broken((n) => { n('D.case.040').if = { flag: 'f.nope' }; })).toContain('條件可能永遠不成立');
  });
  it('說話的人不在場，或鏡位看不到他', () => {
    expect(broken((n) => { delete n('D.ev.030').stage; })).toContain('說話的 witness_cai 不在場');
    expect(broken((n) => { n('D.ev.050').cam = 'defendant'; })).toContain('看不到說話的 prosecutor');
  });
  it('全部選項都可能被隱藏', () => {
    expect(broken((n) => { for (const c of n('D.open.030').choices!) c.if = { flag: 'f.x' }; })).toContain('至少要有一個選項');
  });
});

describe('條號', () => {
  it('全名', () => {
    expect(lawName('刑訴§166-2Ⅱ')).toBe('刑事訴訟法第 166 條之 2 第 2 項');
    expect(lawName('刑訴§95Ⅰ①')).toBe('刑事訴訟法第 95 條第 1 項第 1 款');
    expect(lawName('法槌使用要點一')).toBe('法槌使用要點第一點');
    expect(articleName('刑訴', '94')).toBe('刑事訴訟法第 94 條');
  });
  it('簡稱和法條檔相同', () => {
    expect(LAW_NAMES).toEqual(Object.fromEntries(Object.entries(law.laws).map(([k, v]) => [k, v.name])));
    expect(NOTE_NAMES).toEqual(Object.fromEntries(Object.entries(law.notes).map(([k, v]) => [k, v.name])));
    expect(lawProblem('憲判8', law)).toBeNull();
  });
});
