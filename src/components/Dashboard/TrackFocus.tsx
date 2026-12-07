import { Link } from 'gatsby';
import { ArrowRight, Flame } from 'lucide-react';
import * as React from 'react';
import MODULE_ORDERING, {
  SECTION_LABELS,
  SectionID,
} from '../../../content/ordering';
import { Goals } from '../../context/UserDataContext/properties/goalTypes';
import { ModuleProgress } from '../../models/module';

const TARGET_LABELS: Record<string, string> = {
  amc8: 'AMC 8',
  amc10: 'AMC 10 / 12',
  aime: 'AIME',
  usamo: 'USAMO and olympiads',
  fun: 'fun',
};

/* Today's solved problems against the daily goal, as a ring. */
function DailyRing({ done, goal }: { done: number; goal: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const part = Math.min(done / goal, 1);
  return (
    <svg className="track-ring" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r={r} className="track-ring-bg" />
      <circle
        cx="32"
        cy="32"
        r={r}
        className="track-ring-fg"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - part)}
        data-met={done >= goal}
      />
    </svg>
  );
}

/*
  The dashboard's one angle: where you are on your track. The headline is
  the next step (the existing "Continue: ..." action); under it the whole
  track is drawn module by module in syllabus order, each segment in its
  status, with a marker on the module you last opened. The figure beside it
  is the track's completed count; the daily streak is the second, smaller
  number. Styles: .track-* in src/styles/components.css.
*/

const STATUS_CLASS: Partial<Record<ModuleProgress, string>> = {
  Complete: 'is-complete',
  Reading: 'is-reading',
  Practicing: 'is-practicing',
  Skipped: 'is-skipped',
  Ignored: 'is-ignored',
};

export default function TrackFocus({
  section,
  lastViewedModuleID,
  continueURL,
  continueLabel,
  progress,
  moduleTitles,
  streak,
  goals,
  solvedToday = 0,
}: {
  section: SectionID;
  lastViewedModuleID: string | null;
  continueURL: string;
  continueLabel: string;
  progress: Record<string, ModuleProgress>;
  moduleTitles: Record<string, string>;
  streak: number;
  goals?: Goals;
  solvedToday?: number;
}): JSX.Element {
  const daily = goals?.completedAt ? goals.dailyProblems : null;
  const chapters = MODULE_ORDERING[section] ?? [];
  const modules = chapters
    .flatMap(chapter => chapter.items)
    .filter(id => moduleTitles[id]);
  const completed = modules.filter(id => progress[id] === 'Complete').length;
  const inProgress = modules.filter(
    id => progress[id] === 'Reading' || progress[id] === 'Practicing'
  ).length;
  const percent = modules.length
    ? Math.round((completed / modules.length) * 100)
    : 0;

  return (
    <section className="track-focus" aria-labelledby="track-focus-title">
      <div className="track-focus-head">
        <div className="min-w-0">
          <p className="track-focus-section">
            {SECTION_LABELS[section]}
            {goals?.completedAt && goals.target ? (
              <Link to="/onboarding" className="track-goal-chip">
                Training for <strong>{TARGET_LABELS[goals.target]}</strong>
              </Link>
            ) : (
              <Link to="/onboarding" className="track-goal-chip">
                Set your goals
              </Link>
            )}
          </p>
          <h2 id="track-focus-title" className="track-focus-title">
            <Link to={continueURL}>{continueLabel}</Link>
          </h2>
          <Link
            to={continueURL}
            className="btn btn-primary btn-lg btn-arrow mt-6"
          >
            {continueLabel.startsWith('Start') ? 'Start' : 'Continue'}
            <ArrowRight aria-hidden="true" strokeWidth={2.25} />
          </Link>
        </div>

        <dl className="track-focus-figures">
          <div>
            <dt>Modules complete</dt>
            <dd>
              <span className="track-focus-big">{completed}</span>
              <span className="track-focus-of">/{modules.length}</span>
            </dd>
          </div>
          {daily ? (
            <div>
              <dt>Today</dt>
              <dd className="track-focus-today">
                <DailyRing done={solvedToday} goal={daily} />
                <span>
                  {solvedToday}
                  <span className="track-focus-of">/{daily}</span>
                </span>
              </dd>
            </div>
          ) : null}
          <div>
            <dt>Day streak</dt>
            <dd className="track-focus-streak">
              <Flame aria-hidden="true" strokeWidth={2} />
              {streak}
            </dd>
          </div>
        </dl>
      </div>

      <ol
        className="track-focus-bar"
        aria-label={`${SECTION_LABELS[section]}: ${completed} of ${modules.length} modules complete, ${inProgress} in progress`}
      >
        {modules.map(id => {
          const here = id === lastViewedModuleID;
          return (
            <li
              key={id}
              className={`${STATUS_CLASS[progress[id]] ?? ''} ${
                here ? 'is-here' : ''
              }`}
              title={`${moduleTitles[id]}: ${progress[id] ?? 'Not Started'}`}
            />
          );
        })}
      </ol>
      <div className="track-focus-legend" aria-hidden="true">
        <span>
          <i className="is-complete" /> Complete
        </span>
        <span>
          <i className="is-practicing" /> Practicing
        </span>
        <span>
          <i className="is-reading" /> Reading
        </span>
        <span>
          <i className="is-skipped" /> Skipped
        </span>
        <span>
          <i className="is-here" /> Last opened
        </span>
        <span className="ml-auto">{percent}% of the track</span>
      </div>
    </section>
  );
}
