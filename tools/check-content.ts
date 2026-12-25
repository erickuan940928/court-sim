// 內容檢查：node tools/check-content.ts（Node 內建支援直接執行 TypeScript）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOK } from '../src/content/story.ts';
import type { LawText } from '../src/rules/law.ts';
import { checkText, type Problem } from './content-rules.ts';
import { checkStory } from './story-rules.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const LAW = path.join('rules', 'law-text.json'); // 官方原文，不檢查用字
const files = [path.join(root, 'index.html'), ...fs.readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(ts|json|css|html)$/.test(f) && f !== LAW).map((f) => path.join(src, f))];
const problems: Problem[] = [];

for (const file of files) {
  const rel = path.relative(root, file);
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => problems.push(...checkText(`${rel}:${i + 1}`, line)));
}

const law = JSON.parse(fs.readFileSync(path.join(src, LAW), 'utf8')) as LawText;
const engine = fs.readFileSync(path.join(root, 'docs', 'ENGINE.md'), 'utf8');
const codes = new Set(engine.match(/ERR_[A-Z_]+[A-Z]/g));
// 對照表裡 `ERR_DEATH_*` 這種寫法，後半段列在同一行：`INTENT`、`GRAVITY`…
for (const [, head, row] of engine.matchAll(/^\| `(ERR_[A-Z]+_)\*` \|(.*)$/gm)) for (const [, tail] of row!.matchAll(/`([A-Z_]+)`/g)) codes.add(head! + tail);
problems.push(...checkStory(BOOK, law, codes));

for (const p of problems) console.error(`✗ ${p.where}  ${p.what}`);
console.log(problems.length ? `內容檢查：${problems.length} 個問題` : `內容檢查通過（${files.length} 個檔案，${BOOK.stories.reduce((n, s) => n + s.nodes.length, 0)} 格劇本）`);
process.exitCode = problems.length ? 1 : 0;
