import * as React from 'react';

/*
  One classification for every module: each section and labelled block is an
  Overview, Concept, Example, Strategy, Pitfall, Practice, Solution or Notes,
  read from its heading or bold label. A kind has one icon and one hue, used
  the same way in the article (section markers, labelled blocks), the table
  of contents and the module header's anatomy row. Nothing is written into
  the MDX: authors keep writing "## Common Pitfalls" or "**Solution:**".
  Styles: .kind-* in src/styles/generalStyles.css (--kind is the hue).

  The marks are the margin marks of a maths text, in KaTeX's serif:
  § a section, ∀ a general truth, ∴ therefore, ⇒ a move that gets somewhere,
  ⊥ a contradiction, □ a box left open for you, ■ the box that ends a proof,
  † a footnote.
*/

export type SectionKind =
  | 'overview'
  | 'concept'
  | 'example'
  | 'strategy'
  | 'pitfall'
  | 'practice'
  | 'solution'
  | 'notes';

export const SECTION_KINDS: Record<
  SectionKind,
  { label: string; plural: string; mark: string; hue: string }
> = {
  overview: {
    label: 'Overview',
    plural: 'Overview',
    mark: '§',
    hue: '#e9dfd9',
  },
  concept: {
    label: 'Concept',
    plural: 'Concepts',
    mark: '∀',
    hue: '#8fb5ff',
  },
  example: {
    label: 'Example',
    plural: 'Examples',
    mark: '∴',
    hue: '#7fd3a7',
  },
  strategy: {
    label: 'Strategy',
    plural: 'Strategy',
    mark: '⇒',
    hue: '#f2c46d',
  },
  pitfall: {
    label: 'Pitfall',
    plural: 'Pitfalls',
    mark: '⊥',
    hue: '#ff9a6b',
  },
  practice: {
    label: 'Practice',
    plural: 'Practice',
    mark: '□',
    hue: '#ff3764',
  },
  solution: {
    label: 'Solution',
    plural: 'Solutions',
    mark: '■',
    hue: '#6fd6d0',
  },
  notes: {
    label: 'Notes',
    plural: 'Notes',
    mark: '†',
    hue: '#b9b0ab',
  },
};

// Order matters: the first rule that matches wins ("Worked Probability
// Example" is an example, "Key Contest Insight" a strategy).
const HEADING_RULES: [SectionKind, RegExp][] = [
  [
    'practice',
    /\b(practice|exercises?|problem ?sets?|drills?|problems? (&|and) practice)\b/i,
  ],
  [
    'pitfall',
    /\b(pitfalls?|mistakes?|traps?|caution|warnings?|what goes wrong|errors?)\b/i,
  ],
  ['solution', /\b(solutions?|proofs?|answers?)\b/i],
  [
    'example',
    /\b(examples?|worked|demonstrations?|walk-?through|illustrations?|demo)\b/i,
  ],
  [
    'strategy',
    /\b(strateg\w*|tips?|techniques?|tricks?|checklist|insights?|heuristics?|hints?|approach(es)?|when to (use|reach))\b/i,
  ],
  ['overview', /\b(overview|introduction|intro|motivation|background|why)\b/i],
  [
    'notes',
    /\b(additional resources|resources|summary|remarks|conclusion|next steps|reference|further reading|recap|things to remember)\b/i,
  ],
  [
    'concept',
    /\b(key ideas?|definitions?|core|theorems?|lemmas?|propert(y|ies)|formulas?|identit(y|ies)|statement|notation|concepts?|skills?|fundamentals|basics|claim|corollary)\b/i,
  ],
];

// Bold labels that open a paragraph ("**Solution:**", "**Example 2.**").
const LABEL_RULES: [SectionKind, RegExp][] = [
  ['solution', /^(solution|proof|proof sketch|answer|fix)\b/i],
  ['example', /^(example|demo problem|problem|worked example)\b/i],
  [
    'concept',
    /^(theorem|definition|lemma|claim|corollary|key idea|statement|general principle)\b/i,
  ],
  ['strategy', /^(hint|tip|strategy|when to reach for it|insight|idea)\b/i],
  [
    'pitfall',
    /^(what goes wrong|warning|pitfall|common mistake|careful|caution)\b/i,
  ],
  ['notes', /^(note|remark|aside)\b/i],
];

export function classifyHeading(text: string): SectionKind | null {
  const clean = text.replace(/<[^>]+>/g, '').trim();
  for (const [kind, rule] of HEADING_RULES) if (rule.test(clean)) return kind;
  return null;
}

export function classifyLabel(text: string): SectionKind | null {
  const clean = text.trim();
  if (clean.length > 40) return null;
  for (const [kind, rule] of LABEL_RULES) if (rule.test(clean)) return kind;
  return null;
}

/** Plain text of rendered MDX children (strings, numbers, nested elements). */
export function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (React.isValidElement(node)) {
    return textOf((node.props as { children?: React.ReactNode }).children);
  }
  return '';
}

/** The kind's margin mark. Decorative: the heading or label names the kind. */
export function KindMark({
  kind,
  className = '',
}: {
  kind: SectionKind;
  className?: string;
}): JSX.Element {
  return (
    <span
      className={`kind-mark ${className}`.trim()}
      data-mark={kind}
      aria-hidden="true"
    >
      {SECTION_KINDS[kind].mark}
    </span>
  );
}

export const kindStyle = (kind: SectionKind): React.CSSProperties =>
  ({
    '--kind': SECTION_KINDS[kind].hue,
    '--kind-mark': JSON.stringify(SECTION_KINDS[kind].mark),
  }) as React.CSSProperties;
