import { graphql, Link, navigate, PageProps } from 'gatsby';
import {
  ArrowLeft,
  Check,
  Flag,
  Flame,
  Map as MapIcon,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import * as React from 'react';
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
  dashboard shows the goal and today's count against it. Styles: .ob-* in
  src/styles/components.css.
*/

type Option<T> = { value: T; title: string; detail: string };

const TARGETS: Option<GoalTarget>[] = [
  { value: 'amc8', title: 'AMC 8', detail: 'The middle school contest' },
  { value: 'amc10', title: 'AMC 10 / 12', detail: 'The high school contests' },
  { value: 'aime', title: 'AIME', detail: 'The invitational after the AMC' },
  {
    value: 'usamo',
    title: 'USAMO and olympiads',
    detail: 'Proof-based contests',
  },
  { value: 'fun', title: 'Just for fun', detail: 'Math for its own sake' },
];

const LEVELS: Option<GoalLevel>[] = [
  {
    value: 'new',
    title: "I'm new to contest math",
    detail: 'Start from the foundations',
  },
  {
    value: 'some',
    title: "I've taken an AMC",
    detail: 'Comfortable with the basics',
  },
  {
    value: 'aime',
    title: "I've qualified for the AIME",
    detail: 'Ready for harder problems',
  },
  {
    value: 'olympiad',
    title: "I've written olympiad proofs",
    detail: 'Looking for proof practice',
  },
];

const DAILY: Option<number>[] = [
  { value: 1, title: 'Casual', detail: '1 problem a day' },
  { value: 3, title: 'Regular', detail: '3 problems a day' },
  { value: 5, title: 'Serious', detail: '5 problems a day' },
  { value: 8, title: 'Intense', detail: '8 problems a day' },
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

function Choices<T>({
  options,
  value,
  onPick,
}: {
  options: Option<T>[];
  value: T | null;
  onPick: (value: T) => void;
}): JSX.Element {
  return (
    <div className="ob-choices" role="radiogroup">
      {options.map((option, i) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            className="ob-choice"
            onClick={() => onPick(option.value)}
          >
            <kbd className="ob-key" aria-hidden="true">
              {i + 1}
            </kbd>
            <span className="ob-choice-text">
              <span className="ob-choice-title">{option.title}</span>
              <span className="ob-choice-detail">{option.detail}</span>
            </span>
            <span className="ob-check" aria-hidden="true">
              <Check strokeWidth={3} />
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
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          style={
            {
              '--x': `${(i * 37) % 100}%`,
              '--d': `${(i % 6) * 60}ms`,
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
  const [target, setTarget] = React.useState<GoalTarget | null>(null);
  const [level, setLevel] = React.useState<GoalLevel | null>(null);
  const [daily, setDaily] = React.useState<number | null>(null);
  const [cheer, setCheer] = React.useState(0);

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
  const pick =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setCheer(c => c + 1);
    };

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
    setStep(s => Math.min(3, s + 1));
  }, [step, target, level, daily, setGoals]);

  const close = () => {
    if (!saved.completedAt) setGoals({ skipped: true });
    navigate('/dashboard');
  };

  // Number keys choose, Enter continues.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const n = Number(e.key);
      const lists = [TARGETS, LEVELS, DAILY] as Option<unknown>[][];
      if (step < 3 && n >= 1 && n <= lists[step].length) {
        const value = lists[step][n - 1].value;
        [setTarget, setLevel, setDaily][step](value as never);
        setCheer(c => c + 1);
      } else if (e.key === 'Enter' && answered && step < 3) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, answered, next]);

  const targetTitle = TARGETS.find(t => t.value === target)?.title;
  const dailyOption = DAILY.find(d => d.value === daily);

  return (
    <Layout>
      <SEO title="Set your goals" image={null} pathname={props.path} noIndex />
      <div className="ob-page" data-page-tone="dark">
        <header className="ob-top">
          <button
            type="button"
            className="ob-icon-btn"
            onClick={close}
            aria-label="Close and go to the dashboard"
          >
            <X />
          </button>
          <ol className="ob-progress" aria-label={`Step ${step + 1} of 4`}>
            {STEPS.map((_, i) => (
              <li key={i} data-done={i < step} data-current={i === step} />
            ))}
          </ol>
          <span className="ob-count">{step + 1}/4</span>
        </header>

        {loaded && (
          <main className="ob-main" key={step}>
            <div className="ob-guide">
              <img
                key={cheer}
                className="ob-mascot"
                src={
                  step === 3 || cheer > 0
                    ? '/images/landing/love-mascot.webp'
                    : '/images/landing/title-mascot.webp'
                }
                alt=""
                width={112}
                height={112}
              />
              <p className="ob-bubble">{STEPS[step].say}</p>
            </div>

            <h1 className="ob-title">{STEPS[step].title}</h1>

            {step === 0 && (
              <Choices
                options={TARGETS}
                value={target}
                onPick={pick(setTarget)}
              />
            )}
            {step === 1 && (
              <Choices options={LEVELS} value={level} onPick={pick(setLevel)} />
            )}
            {step === 2 && (
              <Choices options={DAILY} value={daily} onPick={pick(setDaily)} />
            )}
            {step === 3 && (
              <div className="ob-plan">
                <Confetti />
                <ul>
                  <li>
                    <Target />
                    <span>
                      <span className="ob-plan-label">Training for</span>
                      {targetTitle}
                    </span>
                  </li>
                  <li>
                    <MapIcon />
                    <span>
                      <span className="ob-plan-label">Start on</span>
                      {SECTION_LABELS[section]}
                      {firstModule && titles[firstModule]
                        ? `: ${titles[firstModule]}`
                        : ''}
                    </span>
                  </li>
                  <li>
                    <Flame />
                    <span>
                      <span className="ob-plan-label">Daily goal</span>
                      {dailyOption?.detail}
                    </span>
                  </li>
                </ul>
                <div className="ob-plan-actions">
                  <Link to={firstURL} className="btn btn-primary btn-lg">
                    <Sparkles aria-hidden="true" />
                    Start the first lesson
                  </Link>
                  <Link to="/dashboard" className="btn btn-secondary btn-lg">
                    <Flag aria-hidden="true" />
                    Go to the dashboard
                  </Link>
                </div>
              </div>
            )}
          </main>
        )}

        {step < 3 && (
          <footer className="ob-foot">
            <div className="ob-foot-inner">
              {step > 0 ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setStep(s => s - 1)}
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
