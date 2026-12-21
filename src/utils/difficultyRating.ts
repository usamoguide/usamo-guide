/*
  A problem's place on the guide's 0.5–10 difficulty scale (the scale on each
  problem page: 1 is a beginner middle-school problem, 5 a harder AIME
  problem, 8 a high-level olympiad problem).

  Problems carry only a coarse label (Very Easy … Insane), so the rating is
  estimated: from the contest and problem number where the contest has a known
  difficulty curve (AMC 8, AMC 10/12, AHSME, AIME, USA(J)MO), and otherwise
  from the label, read against the source's level. Estimates are rounded to
  the scale's half steps and shown with "≈".
*/

type RatableProblem = {
  source?: string | null;
  name?: string | null;
  uniqueId?: string | null;
  difficulty?: string | null;
};

const LABEL_LEVEL: Record<string, number> = {
  'Very Easy': 0,
  Easy: 1,
  Normal: 2,
  Medium: 2,
  Hard: 3,
  'Very Hard': 4,
  Insane: 5,
};

// The label read against the source: a "Hard" olympiad problem is far above
// a "Hard" problem from a middle-school set.
const TIERS: { test: RegExp; ratings: number[] }[] = [
  {
    test: /\b(IMO|TST|TSTST|USAMO|USAJMO|USA\(J\)MO|olympiad|ISL|Shortlist|Team Selection)\b/i,
    ratings: [5, 5.5, 6, 7, 8, 9],
  },
  {
    test: /\b(AIME|HMMT|Harvard-MIT|PUMaC|BAMO|Bay Area|ARML|CMIMC|SMT)\b/i,
    ratings: [3, 3.5, 4, 4.5, 5, 6],
  },
  {
    test: /\b(AMC 1[02]|AHSME|Berkeley|MathNet)\b/i,
    ratings: [1.5, 2, 2.5, 3, 4, 5],
  },
];
const DEFAULT_RATINGS = [1, 1.5, 2, 2.5, 3.5, 4.5];

function problemNumber(p: RatableProblem): number | null {
  const fromName = p.name?.match(/^Problem (\d{1,2})\b/);
  if (fromName) return Number(fromName[1]);
  const fromId = p.uniqueId?.match(/-(\d{1,2})$/);
  return fromId ? Number(fromId[1]) : null;
}

function byNumber(source: string, n: number, p: RatableProblem): number | null {
  const s = source.toUpperCase();
  const id = (p.uniqueId ?? '').toLowerCase();
  if (s === 'AMC 8' || s === 'AJHSME') {
    return n <= 5 ? 1 : n <= 12 ? 1.5 : n <= 18 ? 2 : n <= 22 ? 2.5 : 3;
  }
  if (s === 'AMC 10' || id.startsWith('amc10')) {
    return n <= 5
      ? 1.5
      : n <= 10
        ? 2
        : n <= 15
          ? 2.5
          : n <= 20
            ? 3
            : n <= 23
              ? 3.5
              : 4;
  }
  if (s === 'AMC 12' || id.startsWith('amc12')) {
    return n <= 5
      ? 2
      : n <= 10
        ? 2.5
        : n <= 15
          ? 3
          : n <= 20
            ? 3.5
            : n <= 23
              ? 4
              : 4.5;
  }
  if (s === 'AHSME') {
    // Older papers ran to 30 or 35 problems; read the position as a share.
    const total = n > 30 ? 35 : 30;
    const at = n / total;
    return at <= 0.2
      ? 2
      : at <= 0.4
        ? 2.5
        : at <= 0.6
          ? 3
          : at <= 0.8
            ? 3.5
            : 4;
  }
  if (s === 'AIME') {
    return n <= 3
      ? 3.5
      : n <= 6
        ? 4
        : n <= 9
          ? 4.5
          : n <= 12
            ? 5
            : n <= 14
              ? 5.5
              : 6;
  }
  if ((s === 'USAMO' || s === 'USAJMO') && n <= 6) {
    return [6, 7, 8][(n - 1) % 3];
  }
  return null;
}

export function estimateRating(p: RatableProblem): number | null {
  const source = (p.source ?? '').trim();
  const n = problemNumber(p);
  if (n !== null) {
    const r = byNumber(source, n, p);
    if (r !== null) return r;
  }
  if (/Mastering AMC 8/i.test(source)) return 1.5;
  const level = LABEL_LEVEL[p.difficulty ?? ''];
  if (level === undefined) return null;
  const tier = TIERS.find(t => t.test.test(`${source} ${p.name ?? ''}`));
  return (tier?.ratings ?? DEFAULT_RATINGS)[level];
}

/** The scale's own words for a rating, for tooltips. */
export function ratingDescription(r: number): string {
  if (r <= 0.5) return 'Easiest competition problems';
  if (r <= 1) return 'Beginner, moderate middle-school level';
  if (r <= 1.5) return 'Stronger beginner, mid-contest middle school';
  if (r <= 2) return 'Motivated beginner';
  if (r <= 2.5) return 'Advanced beginner';
  if (r <= 3) return 'Early intermediate, creative thinking';
  if (r <= 3.5) return 'Tougher early intermediate';
  if (r <= 4) return 'Intermediate';
  if (r <= 4.5) return 'Upper intermediate';
  if (r <= 5) return 'Harder AIME or simple olympiad';
  if (r <= 6) return 'High-level AIME or introductory olympiad';
  if (r <= 7) return 'Tougher olympiad';
  if (r <= 8) return 'High-level olympiad';
  if (r <= 9) return 'Expert olympiad';
  return 'Hardest olympiad problems';
}

/** Band for colour: easy (green) to very hard (rose). */
export function ratingBand(r: number): 'easy' | 'medium' | 'hard' | 'olympiad' {
  return r <= 2 ? 'easy' : r <= 4 ? 'medium' : r <= 6 ? 'hard' : 'olympiad';
}
