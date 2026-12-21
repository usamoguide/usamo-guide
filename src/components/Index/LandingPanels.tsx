import { Link } from 'gatsby';
import { ArrowUpRight } from 'lucide-react';
import * as React from 'react';
import MODULE_ORDERING, { SectionID } from '../../../content/ordering';
import DifficultyBox from '../DifficultyBox';

/*
  Product panels for the landing page. The track ladder reads content/ordering.ts
  at build time, so its counts and chapters stay true as modules are added. The
  practice problems below are real entries from Vieta's Formulas
  (content/2_Intermediate/Vieta_Formulas.problems.json). Nothing here moves on
  scroll: the practice rings toggle on click and the progress legend
  highlights its segment under the pointer or focus.
*/

const ladder: { id: SectionID; name: string; contest: string }[] = [
  { id: 'foundations', name: 'Foundations', contest: 'AMC 8' },
  { id: 'intermediate', name: 'Intermediate', contest: 'AMC 10-12' },
  { id: 'advanced', name: 'Advanced', contest: 'AIME' },
  { id: 'usamo', name: 'Olympiad', contest: 'USA(J)MO' },
];

const rungs = ladder.map(track => {
  const chapters = MODULE_ORDERING[track.id];
  return {
    ...track,
    chapters: chapters.map(chapter => chapter.name),
    modules: chapters.reduce((sum, chapter) => sum + chapter.items.length, 0),
  };
});

const totalModules = rungs.reduce((sum, rung) => sum + rung.modules, 0);

export function TrackLadder(): JSX.Element {
  return (
    <div className="lx-panel">
      <div className="lx-panel-head">
        <span>AMC 8 &rarr; USA(J)MO</span>
        <span className="lx-data">{totalModules} modules</span>
      </div>
      <ol className="lx-ladder">
        {rungs.map((rung, index) => (
          <li key={rung.id} style={{ '--rung': index } as React.CSSProperties}>
            <Link to={`/${rung.id}`} className="lx-rung">
              <span className="flex items-start justify-between gap-3">
                <span>
                  <span className="lx-rung-name">{rung.name}</span>
                  <span className="lx-rung-contest">{rung.contest}</span>
                </span>
                <ArrowUpRight
                  className="lx-rung-arrow"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
              <span className="lx-rung-chapters">
                {rung.chapters.slice(0, 4).join(' · ')}
                {rung.chapters.length > 4 && (
                  <span className="text-[var(--text-muted)]">
                    {' '}
                    + {rung.chapters.length - 4} more
                  </span>
                )}
              </span>
              <span className="lx-rung-bar" aria-hidden="true" />
              <span className="lx-rung-count lx-data">
                {rung.modules} modules
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

const practiceProblems: {
  name: string;
  tags: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}[] = [
  {
    name: '2003 AMC 10A Problem 18',
    tags: "Quadratic, Vieta's Formulas",
    difficulty: 'Easy',
  },
  {
    name: '1983 AIME Problem 3',
    tags: 'Quadratic, Substitution',
    difficulty: 'Medium',
  },
  {
    name: '2023 AMC 12B Problem 14',
    tags: "Polynomials, Vieta's Formulas",
    difficulty: 'Medium',
  },
  {
    name: 'HMMT 1998',
    tags: "Vieta's formulas",
    difficulty: 'Hard',
  },
  {
    name: 'Berkeley Math Circle Monthly Contest 5',
    tags: "Vieta's formulas, Symmetric functions",
    difficulty: 'Hard',
  },
];

export function ProblemsPanel(): JSX.Element {
  // The first problem starts solved, as a returning student would see it.
  const [solved, setSolved] = React.useState<Set<number>>(() => new Set([0]));
  const toggle = (index: number) =>
    setSolved(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  return (
    <div className="lx-panel">
      <div className="lx-panel-head">
        <span>Vieta&rsquo;s Formulas &middot; Practice</span>
        <span className="lx-data" aria-live="polite">
          {solved.size}/{practiceProblems.length} solved
        </span>
      </div>
      <ul className="lx-problems">
        {practiceProblems.map((problem, index) => {
          const isSolved = solved.has(index);
          return (
            <li key={problem.name} className={isSolved ? 'is-solved' : ''}>
              <button
                type="button"
                className="lx-problem-check"
                aria-pressed={isSolved}
                aria-label={`Mark ${problem.name} as solved`}
                onClick={() => toggle(index)}
              />
              <span className="min-w-0">
                <span className="lx-problem-name">{problem.name}</span>
                <span className="lx-problem-tags">{problem.tags}</span>
              </span>
              <DifficultyBox difficulty={problem.difficulty} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const progress = [
  { label: 'Completed', value: 6, tone: 'var(--brand-red)' },
  { label: 'In progress', value: 3, tone: 'rgba(255,55,100,0.45)' },
  { label: 'Skipped', value: 2, tone: 'rgba(244,237,234,0.4)' },
  { label: 'Not started', value: 1, tone: 'rgba(244,237,234,0.14)' },
];

export function ProgressPanel(): JSX.Element {
  const [active, setActive] = React.useState<string | null>(null);
  const total = progress.reduce((sum, item) => sum + item.value, 0);
  const shown = progress.find(item => item.label === active) ?? progress[0];
  const share = Math.round((shown.value / total) * 100);
  const caption =
    shown === progress[0]
      ? `of ${total} modules complete`
      : `of ${total} modules ${shown.label.toLowerCase()}`;
  return (
    <div className="lx-panel">
      <div className="lx-panel-head">
        <span>Your dashboard</span>
        <span>Example</span>
      </div>
      <div className="lx-progress" data-active={active ?? undefined}>
        <div>
          <p className="lx-progress-value lx-data">{share}%</p>
          <p className="lx-progress-caption">{caption}</p>
        </div>
        <div onMouseLeave={() => setActive(null)}>
          <div className="lx-progress-bar" aria-hidden="true">
            {progress.map(item => (
              <span
                key={item.label}
                className={
                  active && active !== item.label ? 'is-dim' : undefined
                }
                style={{
                  width: `${(item.value / total) * 100}%`,
                  background: item.tone,
                }}
              />
            ))}
          </div>
          <ul className="lx-progress-legend">
            {progress.map(item => (
              <li key={item.label}>
                <button
                  type="button"
                  aria-pressed={active === item.label}
                  onMouseEnter={() => setActive(item.label)}
                  onFocus={() => setActive(item.label)}
                  onBlur={() => setActive(null)}
                  onClick={() =>
                    setActive(current =>
                      current === item.label ? null : item.label
                    )
                  }
                >
                  <span
                    aria-hidden="true"
                    className="lx-progress-swatch"
                    style={{ background: item.tone }}
                  />
                  <span className="lx-progress-label">{item.label}</span>
                  <span className="lx-data ml-auto">{item.value}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
