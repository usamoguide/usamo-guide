// Render every problem statement / choice / solution exactly as
// ProblemStatementMarkdown does, and report KaTeX errors and unparsed TeX.
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
const root = process.argv[2];
const require = createRequire(path.join(root, 'package.json'));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ReactMarkdown = (
  await import(path.join(root, 'node_modules/react-markdown/index.js'))
).default;
const remarkGfm = (
  await import(path.join(root, 'node_modules/remark-gfm/index.js'))
).default;
const remarkMath = (
  await import(path.join(root, 'node_modules/remark-math/index.js'))
).default;
const rehypeKatex = (
  await import(path.join(root, 'node_modules/rehype-katex/index.js'))
).default;
const { normalizeTexDelimiters, transformFigureBlocks } = require(
  path.join(root, 'src/utils/problemFigures.js')
);
const KATEX_OPTIONS = {
  strict: false,
  errorColor: '#ef4444',
  macros: {
    '\\overarc': '\\overgroup',
    '\\arc': '\\overgroup',
    '\\degree': '^{\\circ}',
    '\\dg': '^{\\circ}',
  },
};

function render(src) {
  const processed = normalizeTexDelimiters(transformFigureBlocks(src ?? ''));
  return renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [[rehypeKatex, KATEX_OPTIONS]],
      },
      processed
    )
  );
}
function problemsOf(file) {
  const d = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out = [];
  for (const [k, v] of Object.entries(d))
    if (Array.isArray(v))
      for (const p of v)
        if (p && typeof p === 'object' && p.uniqueId) out.push(p);
  return out;
}
const files = process.argv.slice(3);
const results = [];
for (const file of files) {
  for (const p of problemsOf(file)) {
    const fields = [['statement', p.statement]];
    const it = p.interaction;
    if (it && Array.isArray(it.choices))
      it.choices.forEach((c, i) => fields.push([`choice${i}`, c]));
    const sr = p.solutionReveal;
    if (sr && typeof sr === 'object')
      for (const [k, v] of Object.entries(sr))
        if (typeof v === 'string') fields.push([`solution.${k}`, v]);
    for (const [field, src] of fields) {
      if (typeof src !== 'string' || !src.trim()) continue;
      let html;
      try {
        html = render(src);
      } catch (e) {
        results.push({
          file,
          id: p.uniqueId,
          field,
          kind: 'crash',
          msg: String(e).slice(0, 160),
        });
        continue;
      }
      for (const m of html.matchAll(/class="katex-error"[^>]*title="([^"]*)"/g))
        results.push({
          file,
          id: p.uniqueId,
          field,
          kind: 'katex',
          msg: m[1]
            .replace(
              /&#x27;|&quot;|&amp;/g,
              c => ({ '&#x27;': "'", '&quot;': '"', '&amp;': '&' })[c]
            )
            .slice(0, 160),
        });
      const text = html
        .replace(
          /<span class="katex">[\s\S]*?<\/annotation><\/semantics><\/math><\/span>/g,
          ''
        )
        .replace(/<[^>]+>/g, ' ');
      const leftover = text.match(
        /\$[^$]*\$|\\(?:frac|sqrt|cdot|times|left|right|text|dfrac|angle|triangle|pi|le|ge|neq|overline|mathrm|begin)\b/
      );
      if (leftover)
        results.push({
          file,
          id: p.uniqueId,
          field,
          kind: 'raw',
          msg: leftover[0].slice(0, 80),
        });
    }
  }
}
if (process.env.OUT)
  fs.writeFileSync(process.env.OUT, JSON.stringify(results, null, 1));
for (const r of results)
  console.log(
    `${r.kind}\t${r.id}\t${r.field}\t${r.msg.replace(/\s+/g, ' ').slice(0, 100)}`
  );
console.log('issues', results.length);
