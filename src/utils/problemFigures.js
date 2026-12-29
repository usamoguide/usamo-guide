/**
 * Shared logic for AoPS-style figure blocks embedded in problem markdown.
 *
 * Problem statements/solutions may contain:
 *   [asy] ...Asymptote code... [/asy]
 *   [latex] ...full LaTeX (tikz, tabular, etc.)... [/latex]
 * plus fenced variants (```asy / ```latex).
 *
 * These blocks are compiled offline to SVG by `scripts/compile-figures.mjs`
 * (run `yarn compile:figures`; requires a TeX distribution with `asy`,
 * `latex`, and `dvisvgm`). The compiled SVGs are committed under
 * `static/generated/figures/` and named by a content hash, so the client can
 * rewrite a block to its image URL without any manifest lookup.
 *
 * This file is plain CommonJS so it can be consumed both by webpack (via the
 * sibling .d.ts) and by the Node compile script.
 */

const FIGURES_URL_PREFIX = '/generated/figures/';

const BLOCK_PATTERNS = [
  { type: 'asy', regex: /\[asy\]([\s\S]*?)\[\/asy\]/g },
  { type: 'latex', regex: /\[latex\]([\s\S]*?)\[\/latex\]/g },
  { type: 'asy', regex: /```asy\n([\s\S]*?)```/g },
  { type: 'latex', regex: /```latex\n([\s\S]*?)```/g },
];

/** Normalize figure source so JSON round-trips hash identically. */
function normalizeFigureCode(code) {
  return code.replace(/\r\n/g, '\n').trim();
}

const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const FNV_MASK = 0xffffffffffffffffn;

/**
 * FNV-1a 64-bit over `type + '\0' + normalized code`. Chosen over a crypto
 * hash because it is synchronous in the browser (crypto.subtle is async);
 * 64 bits is ample for the size of the problem bank.
 */
function figureHash(type, code) {
  const s = type + '\u0000' + normalizeFigureCode(code);
  let h = FNV_OFFSET;
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i));
    h = (h * FNV_PRIME) & FNV_MASK;
  }
  return h.toString(16).padStart(16, '0');
}

function figureFileName(type, code) {
  return `${type}-${figureHash(type, code)}.svg`;
}

function figureUrl(type, code) {
  return FIGURES_URL_PREFIX + figureFileName(type, code);
}

/**
 * Extract every figure block from a markdown string.
 * @returns {{type: 'asy'|'latex', code: string, hash: string, fileName: string}[]}
 */
function extractFigureBlocks(markdown) {
  if (!markdown) return [];
  const out = [];
  for (const { type, regex } of BLOCK_PATTERNS) {
    regex.lastIndex = 0;
    let m;
    while ((m = regex.exec(markdown)) !== null) {
      const code = normalizeFigureCode(m[1]);
      if (!code) continue;
      out.push({
        type,
        code,
        hash: figureHash(type, code),
        fileName: figureFileName(type, code),
      });
    }
  }
  return out;
}

/**
 * Replace every figure block with a block-level markdown image pointing at
 * its compiled SVG. Safe to run on strings without figure blocks.
 */
function transformFigureBlocks(markdown) {
  if (!markdown) return markdown;
  // Scraped text sometimes wraps a figure in math delimiters
  // (`$ [asy]...[/asy] $`); left behind, those two `$` shift the pairing of
  // every formula after the figure.
  let result = markdown.replace(
    /(?<![\\$])\$\s*(\[(asy|latex)\][\s\S]*?\[\/\2\])\s*\$(?!\$)/g,
    '$1'
  );
  for (const { type, regex } of BLOCK_PATTERNS) {
    result = result.replace(regex, (match, code) => {
      if (!normalizeFigureCode(code)) return '';
      return `\n\n![figure](${figureUrl(type, code)})\n\n`;
    });
  }
  return result;
}

/**
 * Convert LaTeX \( ... \) and \[ ... \] delimiters into the $ / $$ forms
 * remark-math understands. Lookbehinds skip `\\[2pt]`-style spacing args
 * (the bracket there is preceded by a second backslash).
 */
function normalizeTexDelimiters(markdown) {
  if (!markdown) return markdown;
  const delimited = normalizeScrapedDisplayMath(markdown)
    .replace(/(?<!\\)\\\[([\s\S]*?)(?<!\\)\\\]/g, (_m, tex) => `$$${tex}$$`)
    .replace(/(?<!\\)\\\(([\s\S]*?)(?<!\\)\\\)/g, (_m, tex) => `$${tex}$`);
  return normalizeDisplayFences(
    normalizeMathDollars(normalizeCurrency(wrapBareDisplayEnvs(delimited)))
  );
}

/**
 * An escaped dollar inside math (`$3000\text{ lire} = \$1.60$`) ends the
 * span early in remark-math. Swap it for KaTeX's `\char"24`, which draws
 * the same glyph without a `$` character. Escaped dollars in prose stay.
 */
function normalizeMathDollars(markdown) {
  if (!markdown || !markdown.includes('\\$')) return markdown;
  let out = '';
  let inInline = false;
  let inDisplay = false;
  for (let i = 0; i < markdown.length; i++) {
    const ch = markdown[i];
    if (ch === '\\' && i + 1 < markdown.length) {
      const next = markdown[i + 1];
      out += next === '$' && (inInline || inDisplay) ? '\\char"24 ' : ch + next;
      i++;
    } else if (ch === '$' && markdown[i + 1] === '$' && !inInline) {
      inDisplay = !inDisplay;
      out += '$$';
      i++;
    } else {
      if (ch === '$' && !inDisplay) inInline = !inInline;
      out += ch;
    }
  }
  return out;
}

/**
 * remark-math only closes a display block on a line of its own, so AoPS-style
 * `$$\nx = 1$$ so ...` swallows the rest of the solution into one formula.
 * Put display delimiters that start a line, or that span lines, on their own
 * lines. Inline `$$x$$` within a sentence is left alone, as are strings
 * with an odd number of `$$` (we would only guess at the pairing).
 */
function normalizeDisplayFences(markdown) {
  if (!markdown || !markdown.includes('$$')) return markdown;
  // Re-flowing lines would drop the `> ` prefix of quoted blocks.
  if (/^[ \t]*>/m.test(markdown)) return markdown;
  const parts = markdown.split(/(?<!\\)\$\$/);
  if (parts.length < 3 || parts.length % 2 === 0) return markdown;
  let out = parts[0];
  for (let i = 1; i < parts.length; i += 2) {
    const inner = parts[i];
    const after = parts[i + 1];
    const startsLine = /(^|\n)[ \t]*$/.test(out);
    if (startsLine || inner.includes('\n')) {
      const head = out.replace(/[ \t]*$/, '');
      out =
        head +
        (head && !head.endsWith('\n') ? '\n' : '') +
        '$$\n' +
        inner.trim() +
        '\n$$\n' +
        after.replace(/^[ \t]*\n?/, '');
    } else {
      out += '$$' + inner + '$$' + after;
    }
  }
  return out;
}

const DISPLAY_ENVS = 'align|alignat|eqnarray|equation|gather|multline|flalign';

/**
 * Text scraped from the AoPS wiki wraps display math in inline delimiters:
 * `$ \[ x = 1 \] $` and `$ \begin{align*} ... \end{align*} $`. KaTeX refuses
 * alignment environments outside display mode, so unwrap both into a display
 * block. KaTeX has no eqnarray; `array{rcl}` lays it out the same way. It
 * also rejects array's optional `[b]`/`[t]` position argument.
 */
function normalizeScrapedDisplayMath(markdown) {
  const block = tex => `\n$$\n${tex.trim()}\n$$\n`;
  return (
    markdown
      .replace(/(?<![\\$])\$\s*\\\[([\s\S]*?)\\\]\s*\$(?!\$)/g, (_m, tex) =>
        block(tex)
      )
      .replace(
        new RegExp(
          `(?<![\\\\$])\\$\\s*(\\\\begin\\{(${DISPLAY_ENVS})\\*?\\}[\\s\\S]*?\\\\end\\{\\2\\*?\\})\\s*(?:\\\\\\\\)?\\s*([.,;:]?)\\s*\\$(?!\\$)`,
          'g'
        ),
        (_m, tex, _env, punct) => block(tex + punct)
      )
      // `\\ [-2ex]` (row spacing after a space) reads as text in KaTeX.
      .replace(/\\\\\s+\[(-?[\d.]+(?:ex|em|pt|mm))\]/g, '\\\\[$1]')
      .replace(/\\begin\{eqnarray\*?\}/g, '\\begin{array}{rcl}')
      .replace(/\\end\{eqnarray\*?\}/g, '\\end{array}')
      .replace(/\\begin\{array\}\[[a-z]\]/g, '\\begin{array}')
      // LaTeX lists in prose (scraped solutions) become Markdown lists.
      .replace(
        /\\begin\{(enumerate|itemize)\}([\s\S]*?)\\end\{\1\}/g,
        (_m, kind, body) =>
          `\n\n${body
            .split(/\\item\b/)
            .slice(1)
            .map(
              item =>
                `${kind === 'enumerate' ? '1.' : '-'} ${item.trim().replace(/\s*\n\s*/g, ' ')}`
            )
            .join('\n')}\n\n`
      )
      // KaTeX has no `@{...}` inter-column material in array specs.
      .replace(
        /\\begin\{array\}\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/g,
        (_m, spec) =>
          `\\begin{array}{${spec.replace(/@\{(?:[^{}]|\{[^{}]*\})*\}/g, '')}}`
      )
  );
}

/**
 * Alignment environments written with no math delimiters at all
 * (`... We simplify. \begin{align*} w &= ... \end{align*}`) render as raw
 * TeX. Wrap any that sit outside math in a display block.
 */
function wrapBareDisplayEnvs(markdown) {
  if (!markdown || !markdown.includes('\\begin{')) return markdown;
  const open = new RegExp(
    `^\\\\begin\\{(${DISPLAY_ENVS}|aligned|gathered|array|cases)(\\*?)\\}`
  );
  let out = '';
  let inInline = false;
  let inDisplay = false;
  for (let i = 0; i < markdown.length; i++) {
    const ch = markdown[i];
    if (ch === '\\') {
      const m = !inInline && !inDisplay && open.exec(markdown.slice(i));
      if (m) {
        const close = `\\end{${m[1]}${m[2]}}`;
        const end = markdown.indexOf(close, i);
        if (end !== -1) {
          const tex = markdown.slice(i, end + close.length);
          out += `\n$$\n${tex.trim()}\n$$\n`;
          i = end + close.length - 1;
          continue;
        }
      }
      out += ch + (markdown[i + 1] ?? '');
      i++;
    } else if (ch === '$' && markdown[i + 1] === '$' && !inInline) {
      inDisplay = !inDisplay;
      out += '$$';
      i++;
    } else {
      if (ch === '$' && !inDisplay) inInline = !inInline;
      out += ch;
    }
  }
  return out;
}

/**
 * AoPS writes money as math: `$\$2$`, `$\$5.04$`. remark-math reads the
 * inner `\$` as a closing delimiter, which mis-pairs every `$` after it and
 * dumps raw TeX into the statement. Rewrite those spans as an escaped
 * Markdown dollar (`\$2`), which renders as plain "$2".
 */
function normalizeCurrency(markdown) {
  if (!markdown) return markdown;
  return markdown.replace(
    /(?<![\\$])\$\\\$\s*(\d[\d,]*(?:\.\d+)?)\s*\$/g,
    (_m, amount) => '\\$' + amount
  );
}

module.exports = {
  normalizeCurrency,
  normalizeMathDollars,
  normalizeDisplayFences,
  wrapBareDisplayEnvs,
  FIGURES_URL_PREFIX,
  normalizeFigureCode,
  figureHash,
  figureFileName,
  figureUrl,
  extractFigureBlocks,
  transformFigureBlocks,
  normalizeTexDelimiters,
};
