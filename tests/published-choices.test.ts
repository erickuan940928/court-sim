// 存檔會記下在哪一格選了什麼；那一格或那個選項不見了，整份存檔就讀不進來（Saves.parse）。
// published-choices.txt 是已經公開過的編號：可以加，不可以刪、不可以搬到別格（P19）。
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { BOOK } from '../src/content/story.ts';

it('公開過的選項編號都還在，舊存檔才讀得進來', () => {
  const gone: string[] = [];
  for (const line of fs.readFileSync(new URL('./published-choices.txt', import.meta.url), 'utf8').trim().split('\n')) {
    const [id, ...choices] = line.split(' ');
    const have = BOOK.storyOf(id!)?.nodes.find((n) => n.id === id)?.choices?.map((c) => c.id) ?? [];
    for (const c of choices) if (!have.includes(c)) gone.push(`${id} ${c}`);
  }
  expect(gone).toEqual([]);
});
