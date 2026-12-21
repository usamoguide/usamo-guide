// Renders every formula in every module (content/**/*.mdx) with KaTeX and
// lists the ones that fail, plus \( \) / \[ \] delimiters that MDX drops.
// Usage: node scripts/content-checks/check-module-tex.mjs [--json]
import katex from 'katex';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('content');
const files = fs
  .readdirSync(root, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .flatMap(d =>
    fs
      .readdirSync(path.join(root, d.name))
      .filter(f => f.endsWith('.mdx'))
      .map(f => path.join(root, d.name, f))
  );

const failures = [];
for (const file of files) {
  let text = fs.readFileSync(file, 'utf8');
  text = text.replace(/^---[\s\S]*?---/, m => m.replace(/[^\n]/g, ' '));
  text = text.replace(/```[\s\S]*?```/g, m => m.replace(/[^\n]/g, ' '));
  text = text.replace(/`[^`\n]*`/g, m => ' '.repeat(m.length));
  const lineOf = i => text.slice(0, i).split('\n').length;
  const seen = [];
  for (const m of text.matchAll(/\$\$([\s\S]+?)\$\$/g)) {
    seen.push([m.index, m.index + m[0].length]);
    try {
      katex.renderToString(m[1], {
        displayMode: true,
        throwOnError: true,
        strict: false,
      });
    } catch (e) {
      failures.push({
        file,
        line: lineOf(m.index),
        tex: m[1].trim().slice(0, 80),
        error: e.message.slice(0, 120),
      });
    }
  }
  const inDisplay = i => seen.some(([a, b]) => i >= a && i < b);
  for (const m of text.matchAll(/(?<![\\$])\$([^$\n]+?)\$(?!\$)/g)) {
    if (inDisplay(m.index)) continue;
    try {
      katex.renderToString(m[1], { throwOnError: true, strict: false });
    } catch (e) {
      failures.push({
        file,
        line: lineOf(m.index),
        tex: m[1].trim().slice(0, 80),
        error: e.message.slice(0, 120),
      });
    }
  }
  for (const m of text.matchAll(/(?<!\\)\\\((.+?)\\\)/g)) {
    failures.push({
      file,
      line: lineOf(m.index),
      tex: m[1].slice(0, 80),
      error: 'uses \\( \\) delimiters, which MDX renders as plain parentheses',
    });
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(failures, null, 2));
} else {
  for (const f of failures) {
    console.log(
      `${path.relative(process.cwd(), f.file)}:${f.line}  ${f.error}\n    ${f.tex}`
    );
  }
  console.log(`\n${failures.length} problem(s) in ${files.length} modules`);
}
process.exitCode = failures.length ? 1 : 0;
