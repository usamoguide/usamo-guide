import { graphql, Link, navigate, PageProps } from 'gatsby';
import { ArrowLeft, Check, X } from 'lucide-react';
import * as React from 'react';
import { flushSync } from 'react-dom';
import { SECTION_LABELS, SectionID } from '../../content/ordering';
import Layout from '../components/layout';
import SEO from '../components/seo';
import {
  firstModuleOf,
  GoalLevel,
  Goals,
  GoalTarget,
  recommendSection,
  useGoals,
  useSetGoals,
} from '../context/UserDataContext/properties/goals';
import { useIsUserDataLoaded } from '../context/UserDataContext/UserDataContext';

/*
  First-run setup, one question a screen: what the student is training for,
  how far along they are, and a daily problem goal. The answers are saved to
  user data (goals) and pick the track and first module to start on; the
  dashboard shows the goal and today's count against it.

  The mascot stays on its stage while the questions slide past it (a view
  transition where the browser has one, a CSS slide where not), and answers
  each choice with a pose and a line. Cards carry what the choice means, not
  an icon: a contest's format, a level meter, a day's problems as dots.
  Styles: .ob-* in src/styles/components.css.
*/

type Mood = 'hello' | 'happy' | 'cheer' | 'sad';
type Option<T> = {
  value: T;
  title: string;
  detail: string;
  reply: string;
  mood?: Mood;
};

const TARGETS: (Option<GoalTarget> & { figure: string; unit: string })[] = [
  {
    value: 'amc8',
    title: 'AMC 8',
    detail: 'The middle school contest',
    figure: '25',
    unit: 'problems · 40 min',
    reply: 'The AMC 8 is a great place to start.',
  },
  {
    value: 'amc10',
    title: 'AMC 10 / 12',
    detail: 'The high school contests',
    figure: '25',
    unit: 'problems · 75 min',
    reply: 'AMC 10 and 12 it is. Plenty to learn.',
  },
  {
    value: 'aime',
    title: 'AIME',
    detail: 'The invitational after the AMC',
    figure: '15',
    unit: 'problems · 3 hrs',
    reply: 'The AIME! Fifteen problems, three hours.',
  },
  {
    value: 'usamo',
    title: 'USAMO and olympiads',
    detail: 'Proof-based contests',
    figure: '6',
    unit: 'problems · 9 hrs',
    reply: "Olympiad proofs. We'll build up to them.",
    mood: 'cheer',
  },
  {
    value: 'fun',
    title: 'Just for fun',
    detail: 'Math for its own sake',
    figure: '∞',
    unit: 'problems · no clock',
    reply: 'The best reason there is.',
  },
];

const LEVELS: Option<GoalLevel>[] = [
  {
    value: 'new',
    title: "I'm new to contest math",
    detail: 'Start from the foundations',
    reply: "Everyone starts somewhere. We'll begin with the foundations.",
  },
  {
    value: 'some',
    title: "I've taken an AMC",
    detail: 'Comfortable with the basics',
    reply: "Nice. We'll skip past the very basics.",
  },
  {
    value: 'aime',
    title: "I've qualified for the AIME",
    detail: 'Ready for harder problems',
    reply: 'Impressive! Harder problems coming up.',
    mood: 'cheer',
  },
  {
    value: 'olympiad',
    title: "I've written olympiad proofs",
    detail: 'Looking for proof practice',
    reply: "Then you'll want proof practice. Let's go.",
    mood: 'cheer',
  },
];

const DAILY: Option<number>[] = [
  {
    value: 1,
    title: 'Casual',
    detail: '1 problem a day',
    reply: 'One a day is 365 problems a year.',
  },
  {
    value: 3,
    title: 'Regular',
    detail: '3 problems a day',
    reply: 'Three a day. A steady habit.',
  },
  {
    value: 5,
    title: 'Serious',
    detail: '5 problems a day',
    reply: 'Five a day. You mean it.',
    mood: 'cheer',
  },
  {
    value: 8,
    title: 'Intense',
    detail: '8 problems a day',
    reply: "Eight a day! I'll keep up.",
    mood: 'cheer',
  },
];

const STEPS = [
  {
    say: "Hi! Let's set up your training. What are you aiming for?",
    title: 'What are you training for?',
  },
  {
    say: 'So I can start you in the right place: where are you now?',
    title: 'How much contest math have you done?',
  },
  {
    say: 'Small and steady beats big and rare.',
    title: 'Pick a daily goal',
  },
  {
    say: "You're all set. Here's where we begin.",
    title: 'Your plan is ready',
  },
];

const MOODS: Mood[] = ['hello', 'happy', 'cheer', 'sad'];
const LEAVING = 'Leaving already? You can set your goals any time.';
const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
// The marks of the lesson pages, scattered behind the stage.
const FIELD = '§∀∴⇒⊥†∑π√∞∫∂∈'.split('');

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Run a state change inside a view transition where the browser has one. */
function transition(dir: 'fwd' | 'back', change: () => void): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (!doc.startViewTransition || reducedMotion()) {
    change();
    return;
  }
  document.documentElement.dataset.obDir = dir;
  doc.startViewTransition(() => flushSync(change));
}

function Figure({ figure, unit }: { figure: string; unit: string }) {
  return (
    <span className="ob-figure" aria-hidden="true">
      <span className="ob-figure-n">{figure}</span>
      <span className="ob-figure-u">
        {unit.split(' · ').map(part => (
          <span key={part}>{part}</span>
        ))}
      </span>
    </span>
  );
}

function Meter({ level }: { level: number }) {
  return (
    <span className="ob-meter" aria-hidden="true">
      {[0, 1, 2, 3].map(i => (
        <i key={i} data-on={i <= level} />
      ))}
    </span>
  );
}

function Dots({ n }: { n: number }) {
  return (
    <span className="ob-dots" data-n={n} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ '--i': i } as React.CSSProperties} />
      ))}
    </span>
  );
}

function Week({ daily }: { daily: number | null }) {
  const n = daily ?? 0;
  return (
    <div className="ob-week" data-empty={!daily}>
      <div className="ob-week-days" aria-hidden="true">
        {WEEK.map((d, day) => (
          <span key={day} className="ob-week-day">
            <span className="ob-week-col">
              {Array.from({ length: 8 }, (_, i) => (
                <i
                  key={i}
                  data-on={i < n}
                  style={{ '--d': day * 7 + i } as React.CSSProperties}
                />
              ))}
            </span>
            {d}
          </span>
        ))}
      </div>
      <p className="ob-week-total" aria-live="polite">
        {daily ? (
          <>
            <strong>{n * 7}</strong> problems a week
          </>
        ) : (
          'Your week fills in as you choose'
        )}
      </p>
    </div>
  );
}

function Choices<T>({
  options,
  value,
  onPick,
  visual,
  label,
}: {
  options: Option<T>[];
  value: T | null;
  onPick: (value: T) => void;
  visual: (option: Option<T>, i: number) => React.ReactNode;
  label: string;
}): JSX.Element {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const current = options.findIndex(o => o.value === value);
  // Radio-group keys: arrows move and choose.
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      e.key
    ];
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + options.length) % options.length;
    onPick(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div className="ob-choices" role="radiogroup" aria-label={label}>
      {options.map((option, i) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            ref={el => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (current < 0 && i === 0) ? 0 : -1}
            className="ob-choice"
            style={{ '--n': i } as React.CSSProperties}
            onClick={() => onPick(option.value)}
            onKeyDown={e => onKeyDown(e, i)}
          >
            {visual(option, i)}
            <span className="ob-choice-text">
              <span className="ob-choice-title">{option.title}</span>
              <span className="ob-choice-detail">{option.detail}</span>
            </span>
            <span className="ob-tail" aria-hidden="true">
              <kbd className="ob-key">{i + 1}</kbd>
              <span className="ob-check">
                <Check strokeWidth={3} />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Confetti(): JSX.Element {
  return (
    <span className="ob-confetti" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={
            {
              '--a': `${(i * 137.5) % 360}deg`,
              '--dist': `${7 + ((i * 53) % 9)}rem`,
              '--d': `${(i % 6) * 40}ms`,
              '--r': `${(i * 47) % 360}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

export default function OnboardingPage(props: PageProps): JSX.Element {
  const { modules } = props.data as {
    modules: {
      nodes: {
        frontmatter: { id: string; title: string };
        fields: { division: string | null };
      }[];
    };
  };
  const titles = React.useMemo(
    () =>
      Object.fromEntries(
        modules.nodes.map(n => [n.frontmatter.id, n.frontmatter.title])
      ),
    [modules]
  );

  const loaded = useIsUserDataLoaded();
  const saved = useGoals();
  const setGoals = useSetGoals();
  const [step, setStep] = React.useState(0);
  const [dir, setDir] = React.useState<'fwd' | 'back'>('fwd');
  const [target, setTarget] = React.useState<GoalTarget | null>(null);
  const [level, setLevel] = React.useState<GoalLevel | null>(null);
  const [daily, setDaily] = React.useState<number | null>(null);
  const [reply, setReply] = React.useState<Option<unknown> | null>(null);
  const [leaving, setLeaving] = React.useState(false);
  const [cheer, setCheer] = React.useState(0);
  const titleRef = React.useRef<HTMLHeadingElement>(null);

  // Start from what was saved before, when editing goals.
  React.useEffect(() => {
    if (!loaded) return;
    setTarget(saved.target);
    setLevel(saved.level);
    setDaily(saved.dailyProblems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const plan: Goals = {
    target,
    level,
    dailyProblems: daily,
    completedAt: null,
    skipped: false,
  };
  const section: SectionID = recommendSection(plan);
  const firstModule = firstModuleOf(section);
  const firstURL = firstModule ? `/${section}/${firstModule}` : '/dashboard';

  const answered = [target, level, daily][step] != null || step === 3;
  const lists = [TARGETS, LEVELS, DAILY] as Option<unknown>[][];
  const setters = [setTarget, setLevel, setDaily] as ((v: unknown) => void)[];

  const pick = React.useCallback(
    (value: unknown) => {
      if (step > 2) return;
      setters[step](value);
      setReply(lists[step].find(o => o.value === value) ?? null);
      setCheer(c => c + 1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step]
  );

  const go = React.useCallback(
    (to: number) => {
      const d = to > step ? 'fwd' : 'back';
      transition(d, () => {
        setDir(d);
        setStep(to);
        setReply(null);
      });
    },
    [step]
  );

  const next = React.useCallback(() => {
    if (step === 2) {
      setGoals({
        target,
        level,
        dailyProblems: daily,
        completedAt: Date.now(),
        skipped: false,
      });
    }
    go(Math.min(3, step + 1));
  }, [step, target, level, daily, setGoals, go]);

  const close = () => {
    if (!saved.completedAt) setGoals({ skipped: true });
    navigate('/dashboard');
  };

  // A new screen: move focus to its question.
  React.useEffect(() => {
    if (cheer || step) titleRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Number keys choose, Enter continues.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) {
        return;
      }
      const n = Number(e.key);
      if (step < 3 && n >= 1 && n <= lists[step].length) {
        pick(lists[step][n - 1].value);
      } else if (
        e.key === 'Enter' &&
        answered &&
        step < 3 &&
        !(e.target instanceof HTMLButtonElement && e.target.closest('.ob-foot'))
      ) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, answered, next, pick]);

  const mood: Mood = leaving
    ? 'sad'
    : step === 3
      ? 'cheer'
      : reply
        ? (reply.mood ?? 'happy')
        : 'hello';
  const say = leaving ? LEAVING : (reply?.reply ?? STEPS[step].say);
  const targetOption = TARGETS.find(t => t.value === target);
  const dailyOption = DAILY.find(d => d.value === daily);

  return (
    <Layout>
      <SEO title="Set your goals" image={null} pathname={props.path} noIndex />
      <div
        className="ob-page"
        data-page-tone="dark"
        style={{ '--step': step } as React.CSSProperties}
      >
        <div className="ob-field" aria-hidden="true">
          {FIELD.map((g, i) => (
            <span
              key={i}
              style={
                {
                  '--x': `${(i * 61) % 100}%`,
                  '--y': `${(i * 37 + 11) % 100}%`,
                  '--z': (i % 4) + 1,
                } as React.CSSProperties
              }
            >
              {g}
            </span>
          ))}
        </div>

        <header className="ob-top">
          <button
            type="button"
            className="ob-icon-btn"
            onClick={close}
            onPointerEnter={() => setLeaving(true)}
            onPointerLeave={() => setLeaving(false)}
            onFocus={() => setLeaving(true)}
            onBlur={() => setLeaving(false)}
            aria-label="Close and go to the dashboard"
          >
            <X />
          </button>
          <div
            className="ob-progress"
            role="progressbar"
            aria-label="Setup progress"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={step + 1}
          >
            <span
              className="ob-progress-fill"
              style={{
                transform: `scaleX(${(step + (answered ? 0.5 : 0.15)) / 3.5})`,
              }}
            />
          </div>
          <span className="ob-count">{step + 1}/4</span>
        </header>

        <div className="ob-body">
          <aside className="ob-stage" aria-live="polite">
            <div className="ob-mascot-wrap" data-mood={mood}>
              <span className="ob-halo" aria-hidden="true" />
              <img
                key={`${mood}-${cheer}`}
                className="ob-mascot"
                src={`/images/onboarding/${mood}.webp`}
                alt=""
                width={220}
                height={220}
              />
              {step === 3 && <Confetti />}
            </div>
            <p className="ob-bubble" key={say}>
              {say}
            </p>
          </aside>

          {loaded && (
            <main className="ob-panel" key={step} data-dir={dir}>
              <p className="ob-eyebrow">
                {step < 3 ? `Question ${step + 1} of 3` : 'All set'}
              </p>
              <h1 className="ob-title" ref={titleRef} tabIndex={-1}>
                {STEPS[step].title}
              </h1>

              {step === 0 && (
                <Choices
                  label={STEPS[0].title}
                  options={TARGETS}
                  value={target}
                  onPick={pick}
                  visual={o => <Figure {...(o as (typeof TARGETS)[0])} />}
                />
              )}
              {step === 1 && (
                <Choices
                  label={STEPS[1].title}
                  options={LEVELS}
                  value={level}
                  onPick={pick}
                  visual={(_, i) => <Meter level={i} />}
                />
              )}
              {step === 2 && (
                <>
                  <Choices
                    label={STEPS[2].title}
                    options={DAILY}
                    value={daily}
                    onPick={pick}
                    visual={o => <Dots n={o.value as number} />}
                  />
                  <Week daily={daily} />
                </>
              )}
              {step === 3 && (
                <div className="ob-plan">
                  <ol className="ob-plan-card">
                    <li style={{ '--n': 0 } as React.CSSProperties}>
                      <span className="ob-plan-label">Training for</span>
                      <span className="ob-plan-value">
                        {targetOption?.title}
                      </span>
                      {targetOption && (
                        <Figure
                          figure={targetOption.figure}
                          unit={targetOption.unit}
                        />
                      )}
                    </li>
                    <li style={{ '--n': 1 } as React.CSSProperties}>
                      <span className="ob-plan-label">Start on</span>
                      <span className="ob-plan-value">
                        {SECTION_LABELS[section]}
                        {firstModule && titles[firstModule] && (
                          <span className="ob-plan-sub">
                            {titles[firstModule]}
                          </span>
                        )}
                      </span>
                      <Meter level={LEVELS.findIndex(l => l.value === level)} />
                    </li>
                    <li style={{ '--n': 2 } as React.CSSProperties}>
                      <span className="ob-plan-label">Daily goal</span>
                      <span className="ob-plan-value">
                        {dailyOption?.detail}
                      </span>
                      {dailyOption && <Dots n={dailyOption.value} />}
                    </li>
                  </ol>
                  <div className="ob-plan-actions">
                    <Link to={firstURL} className="btn btn-primary btn-lg">
                      Start the first lesson
                    </Link>
                    <Link to="/dashboard" className="btn btn-secondary btn-lg">
                      Go to the dashboard
                    </Link>
                  </div>
                </div>
              )}
            </main>
          )}
        </div>

        {/* Preload the poses, so a reaction never waits on the network. */}
        <div hidden>
          {MOODS.map(m => (
            <img key={m} src={`/images/onboarding/${m}.webp`} alt="" />
          ))}
        </div>

        {step < 3 && (
          <footer className="ob-foot">
            <div className="ob-foot-inner">
              {step > 0 ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => go(step - 1)}
                >
                  <ArrowLeft aria-hidden="true" />
                  Back
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="btn btn-primary btn-lg ob-continue"
                data-ready={answered}
                disabled={!answered}
                onClick={next}
              >
                Continue
              </button>
            </div>
          </footer>
        )}
      </div>
    </Layout>
  );
}

export const pageQuery = graphql`
  query {
    modules: allXdm(
      filter: {
        fileAbsolutePath: { regex: "/content/" }
        fields: { division: { ne: null } }
      }
    ) {
      nodes {
        frontmatter {
          id
          title
        }
        fields {
          division
        }
      }
    }
  }
`;
