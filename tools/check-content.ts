// 內容檢查：node tools/check-content.ts（Node 內建支援直接執行 TypeScript）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkLengths, checkText, type Problem } from './content-rules.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const files = [path.join(root, 'index.html'), ...fs.readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(ts|json|css|html)$/.test(f)).map((f) => path.join(src, f))];
const problems: Problem[] = [];

for (const file of files) {
  const rel = path.relative(root, file);
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => problems.push(...checkText(`${rel}:${i + 1}`, line)));
  if (rel.startsWith(path.join('src', 'content')) && /\.(ts|json)$/.test(rel)) {
    const data: unknown = rel.endsWith('.json') ? JSON.parse(fs.readFileSync(file, 'utf8')) : await import(pathToFileURL(file).href);
    problems.push(...checkLengths(rel, data));
  }
}

for (const p of problems) console.error(`✗ ${p.where}  ${p.what}`);
console.log(problems.length ? `內容檢查：${problems.length} 個問題` : `內容檢查通過（${files.length} 個檔案）`);
process.exitCode = problems.length ? 1 : 0;
