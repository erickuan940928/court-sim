import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as j1 from '../src/content/j1.ts';
import * as j2 from '../src/content/j2.ts';
import { Book, type Story } from '../src/engine/engine.ts';
import type { Node } from '../src/engine/types.ts';
import type { LawText } from '../src/rules/law.ts';
import { checkStory } from '../tools/story-rules.ts';

const law = JSON.parse(fs.readFileSync(new URL('../src/rules/law-text.json', import.meta.url), 'utf8')) as LawText;
/** 改壞的劇本玩 300 次就看得出來；沒改過的由 npm run content 完整檢查 */
const PLAYS = 300;

describe('第一章的劇本檢查', () => {
  const all = new Set(fs.readFileSync(new URL('../docs/ENGINE.md', import.meta.url), 'utf8').match(/ERR_[A-Z_]+[A-Z]/g));
  function broken1(edit: (find: (id: string) => Node, story: Story) => void): string {
    const story = structuredClone({ chapter: j1.chapter, nodes: j1.nodes, docs: j1.docs });
    edit((id) => story.nodes.find((n) => n.id === id)!, story);
    return checkStory(new Book([story]), law, all, PLAYS).map((p) => `${p.where} ${p.what}`).join('\n');
  }
  it('特殊互動寫錯', () => {
    expect(broken1((n) => { const w = n('J1.warrant.110').widget!; if (w.kind === 'warrant') w.form.rows = w.form.rows.slice(1); })).toContain('沒有這一格的列');
    expect(broken1((n) => { const w = n('J1.clock.100').widget!; if (w.kind === 'clock') w.rows.splice(3, 1); })).toContain('時段沒有相連');
    expect(broken1((n) => { const w = n('J1.clock.100').widget!; if (w.kind === 'clock') w.to.over = 'nope'; })).toContain('to 指的選項不存在：nope');
    expect(broken1((n) => { const w = n('J1.hear.010').widget!; if (w.kind === 'cards') w.rules.pop(); })).toContain('最後一條規則不能有條件');
    expect(broken1((n) => { const w = n('J1.hear.010').widget!; if (w.kind === 'cards') w.rules[0]!.has = ['nope']; })).toContain('規則指的卡不存在');
  });
  it('鏡位、位子不屬於場景', () => {
    expect(broken1((n) => { n('J1.warrant.010').cam = 'bench'; })).toContain('office 沒有鏡位 bench');
    expect(broken1((_, s) => { s.chapter.cast.police_jiang = 'witness'; })).toContain('沒有 police_jiang 的位子');
  });
  it('換場景沒有淡出；空白的文件；不會出現的段落', () => {
    expect(broken1((n) => { delete n('J1.night.010').fade; })).toContain('換場景要有 fade');
    expect(broken1((_, s) => { s.docs[0]!.body = [{ if: { flag: 'f.nope' }, text: '看不到' }]; })).toMatch(/變成空白[^]*不成立|不成立[^]*變成空白/);
  });
});

describe('第二章的劇本檢查', () => {
  const all = new Set(fs.readFileSync(new URL('../docs/ENGINE.md', import.meta.url), 'utf8').match(/ERR_[A-Z_]+[A-Z]/g));
  function broken2(edit: (find: (id: string) => Node, story: Story) => void, plays = 20): string {
    const story = structuredClone({ chapter: j2.chapter, nodes: j2.nodes, docs: j2.docs });
    edit((id) => story.nodes.find((n) => n.id === id)!, story);
    return checkStory(new Book([story]), law, all, plays).map((p) => `${p.where} ${p.what}`).join('\n');
  }
  it('清場與旁聽人數', () => {
    const out = broken2((n) => { delete n('J2.hear.010').fade; });
    expect(out).toContain('clear、audience 只能用在有 fade 的格');
    expect(broken2((n) => { n('J2.hear.010').stage!.push({ audience: 7 }); })).toContain('旁聽人數要是 0～6：7');
  });
  it('表格的條件、fewer、tags', () => {
    const out = broken2((n) => {
      delete n('J2.rule.160').if;
      const a = n('J2.rule.130').widget!; if (a.kind === 'cards') a.rules.find((r) => r.fewer)!.fewer = [9, ['degree', 'nope']];
      const b = n('J2.fin.100').widget!; if (b.kind === 'cards') (b.tags as string[]).pop();
    });
    expect(out).toContain('J2.rule.160 這一列的 if 和這一格的 if 不一樣');
    expect(out).toContain('fewer 的數字超過它列的卡數：9');
    expect(out).toContain('規則指的卡不存在：nope');
    expect(out).toContain('tags 要剛好兩個');
  });
  it('不會出現的註記、結束時沒有定案', () => {
    const out = broken2((n, s) => {
      s.docs[0]!.mark = [{ if: { flag: 'f.nope' }, text: '看不到' }];
      for (const x of s.nodes) for (const c of [x, ...(x.choices ?? [])]) c.set = c.set?.filter((e) => e.set?.[0] !== 'ev.E5.admitted') ?? [];
      void n;
    });
    expect(out).toContain('第 1 個註記');
    expect(out).toContain('E5 的證據能力沒有定案');
  });
});
