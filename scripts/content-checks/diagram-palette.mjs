// One palette for every inline SVG diagram in the modules.
//
// Diagrams were drawn by many hands in many palettes, some for a white page.
// This maps each colour in an <svg> block onto the diagram palette below
// (the hues the section kinds use), so every figure reads as cream strokes
// on the ink ground with the same few accent hues, and stroke widths onto
// three thin weights. Text inside <text> is never touched.
//
//   node scripts/content-checks/diagram-palette.mjs          report only
//   node scripts/content-checks/diagram-palette.mjs --write  rewrite the MDX
import fs from 'node:fs';
import path from 'node:path';

export const PALETTE = {
  ink: '#f4edea', // main strokes, points, labels
  muted: '#a39c9f', // axes, guides, secondary lines
  faint: '#5d5862', // grid lines
  ground: '#0b0a10', // figure ground (hollow points, knockouts)
  blue: '#8fb5ff',
  green: '#7fd3a7',
  amber: '#f2c46d',
  orange: '#ff9a6b',
  red: '#ff6b81',
  teal: '#6fd6d0',
  rose: '#ff8fb3',
};

const NAMED = {
  white: '#ffffff',
  black: '#000000',
  red: '#ff0000',
  blue: '#0000ff',
  green: '#008000',
  lime: '#00ff00',
  yellow: '#ffff00',
  orange: '#ffa500',
  purple: '#800080',
  violet: '#ee82ee',
  pink: '#ffc0cb',
  gray: '#808080',
  grey: '#808080',
  lightgray: '#d3d3d3',
  lightgrey: '#d3d3d3',
  darkgray: '#a9a9a9',
  darkgrey: '#a9a9a9',
  lightblue: '#add8e6',
  navy: '#000080',
  teal: '#008080',
  cyan: '#00ffff',
  magenta: '#ff00ff',
  brown: '#a52a2a',
  gold: '#ffd700',
  silver: '#c0c0c0',
  darkblue: '#00008b',
  darkgreen: '#006400',
  darkred: '#8b0000',
  lightgreen: '#90ee90',
  skyblue: '#87ceeb',
  crimson: '#dc143c',
  tomato: '#ff6347',
  coral: '#ff7f50',
  indigo: '#4b0082',
};

function parse(color) {
  let c = color.trim().toLowerCase();
  if (NAMED[c]) c = NAMED[c];
  let m = c.match(/^#([0-9a-f]{3})$/);
  if (m) c = '#' + [...m[1]].map(x => x + x).join('');
  m = c.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
  if (m) {
    const n = parseInt(m[1], 16);
    return {
      r: n >> 16,
      g: (n >> 8) & 255,
      b: n & 255,
      a: m[2] ? parseInt(m[2], 16) / 255 : 1,
    };
  }
  m = c.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/
  );
  if (m)
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  return null;
}

function hsl({ r, g, b }) {
  [r, g, b] = [r / 255, g / 255, b / 255];
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

function family(h) {
  if (h < 15 || h >= 345) return 'red';
  if (h < 38) return 'orange';
  if (h < 70) return 'amber';
  if (h < 170) return 'green';
  if (h < 250) return 'blue';
  if (h < 300) return 'teal';
  return 'rose';
}

const hex = name => PALETTE[name];
const withAlpha = (name, a) => {
  if (a >= 0.999) return hex(name);
  const n = parseInt(hex(name).slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${+a.toFixed(2)})`;
};

// role: 'stroke' | 'fill' | 'other'; lightPage: the diagram was drawn for white.
export function mapColor(color, role, lightPage) {
  const c = parse(color);
  if (!c) return null;
  const { h, s, l } = hsl(c);
  const a = c.a;
  if (Object.values(PALETTE).includes(color.toLowerCase())) return null;
  if (s < 0.18 || (l > 0.93 && s < 0.5)) {
    // neutrals
    if (l >= 0.8) {
      if (lightPage && role === 'fill') return withAlpha('ground', a);
      return withAlpha('ink', a);
    }
    if (l >= 0.45) return withAlpha('muted', a);
    if (l >= 0.25)
      return lightPage ? withAlpha('ink', a) : withAlpha('faint', a);
    // dark
    if (lightPage) return withAlpha('ink', a);
    if (role === 'fill') return `rgba(244,237,234,${+(0.04 * a).toFixed(3)})`;
    return withAlpha('muted', a);
  }
  const fam = family(h);
  // pastel fills drawn for a white page become a tint of their hue
  if (role === 'fill' && l > 0.8) return withAlpha(fam, Math.min(a, 0.18));
  // very dark hues (navy, dark red) were ink on white: lift to the hue
  return withAlpha(fam, a);
}

const COLOR_TOKEN =
  /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;
const NAMED_ATTR = new RegExp(
  `((?:stroke|fill|stopColor|stop-color|color)\\s*[=:]\\s*\\{?\\s*["'])(${Object.keys(NAMED).join('|')})(["'])`,
  'gi'
);

function roleAt(src, index) {
  const before = src.slice(Math.max(0, index - 24), index).toLowerCase();
  if (/stroke\w*\s*[=:]\s*\{?\s*["']?\s*$/.test(before)) return 'stroke';
  if (/fill\w*\s*[=:]\s*\{?\s*["']?\s*$/.test(before)) return 'fill';
  return 'other';
}

function isLightPage(svg) {
  // Drawn for white when its strokes or text are mostly dark neutrals.
  let dark = 0,
    light = 0;
  for (const m of svg.matchAll(
    /(stroke|fill)\s*[=:]\s*\{?\s*["']?\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|[a-z]+)/g
  )) {
    const c = parse(m[2]);
    if (!c) continue;
    const { s, l } = hsl(c);
    if (s > 0.18) continue;
    if (m[1] === 'stroke' || m[1] === 'fill') {
      if (l < 0.3) dark++;
      if (l > 0.8 && m[1] === 'stroke') light++;
    }
  }
  return dark > light;
}

function weight(svg, value) {
  const vb = svg.match(
    /viewBox\s*=\s*["'][\d.\-]+[\s,]+[\d.\-]+[\s,]+([\d.]+)/
  );
  const w = svg.match(/<svg[^>]*?\swidth\s*=\s*\{?["']?([\d.]+)/);
  const vbW = vb ? +vb[1] : null;
  const shown = Math.min(w ? +w[1] : (vbW ?? 600), 720);
  const scale = vbW ? shown / vbW : 1;
  const px = value * scale;
  const target = px < 1.3 ? 1.25 : px <= 2.2 ? 1.5 : 2.25;
  return +(target / scale).toFixed(3);
}

function normalizeSvg(svg, stats) {
  // Leave <text> contents alone: split them out first.
  const parts = svg.split(/(<text[\s\S]*?<\/text>)/);
  const light = isLightPage(svg);
  if (light) stats.lightPage++;
  return parts
    .map(part => {
      const isText = part.startsWith('<text');
      // a <text> keeps its words; only its opening tag's attributes change
      const head = isText ? part.slice(0, part.indexOf('>') + 1) : part;
      const tail = isText ? part.slice(head.length) : '';
      let out = head.replace(NAMED_ATTR, (all, pre, name, post) => {
        const mapped = mapColor(
          name,
          /stroke/i.test(pre) ? 'stroke' : /fill/i.test(pre) ? 'fill' : 'other',
          light
        );
        if (!mapped) return all;
        stats.colors++;
        return pre + mapped + post;
      });
      out = out.replace(COLOR_TOKEN, (tok, index, src) => {
        const mapped = mapColor(tok, roleAt(src, index), light);
        if (!mapped || mapped.toLowerCase() === tok.toLowerCase()) return tok;
        stats.colors++;
        return mapped;
      });
      out = out.replace(
        /((?:stroke-width|strokeWidth)\s*[=:]\s*\{?\s*["']?)([\d.]+)/g,
        (all, pre, v) => {
          const nv = weight(svg, +v);
          if (nv === +v) return all;
          stats.widths++;
          return pre + nv;
        }
      );
      return out + tail;
    })
    .join('');
}

const write = process.argv.includes('--write');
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

const total = { files: 0, svgs: 0, colors: 0, widths: 0, lightPage: 0 };
for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  const stats = { colors: 0, widths: 0, lightPage: 0 };
  let svgs = 0;
  const next = src.replace(/<svg[\s\S]*?<\/svg>/g, svg => {
    svgs++;
    return normalizeSvg(svg, stats);
  });
  if (next !== src) {
    total.files++;
    console.log(
      `${path.relative(process.cwd(), file)}: ${svgs} svg, ${stats.colors} colours, ${stats.widths} widths${stats.lightPage ? `, ${stats.lightPage} drawn for white` : ''}`
    );
    if (write) fs.writeFileSync(file, next);
  }
  total.svgs += svgs;
  total.colors += stats.colors;
  total.widths += stats.widths;
  total.lightPage += stats.lightPage;
}
console.log(
  `\n${total.svgs} diagrams; ${total.colors} colours and ${total.widths} stroke widths off the palette in ${total.files} files${write ? ' (rewritten)' : ' (run with --write to fix)'}`
);
process.exitCode = !write && total.files ? 1 : 0;
