import { graphql, navigate, PageProps } from 'gatsby';
import * as React from 'react';
import { SECTION_LABELS, SectionID } from '../../content/ordering';
import ActiveItems, { ActiveItem } from '../components/Dashboard/ActiveItems';
import Activity from '../components/Dashboard/Activity';
import DailyStreak from '../components/Dashboard/DailyStreak';
import TrackFocus from '../components/Dashboard/TrackFocus';
import Layout from '../components/layout';
import SEO from '../components/seo';
import TopNavigationBar from '../components/TopNavigationBar/TopNavigationBar';
import { useSignIn } from '../context/SignInContext';
import {
  firstModuleOf,
  recommendSection,
  useGoals,
  useSolvedToday,
} from '../context/UserDataContext/properties/goals';
import { useLastVisitInfo } from '../context/UserDataContext/properties/lastVisit';
import {
  useLastViewedModule,
  useShowIgnoredSetting,
} from '../context/UserDataContext/properties/simpleProperties';
import {
  useUserProgressOnModules,
  useUserProgressOnProblems,
} from '../context/UserDataContext/properties/userProgress';
import {
  useCurrentUser,
  useIsUserDataLoaded,
} from '../context/UserDataContext/UserDataContext';
import {
  useModulesProgressInfo,
  useProblemsProgressInfo,
} from '../utils/getProgressInfo';

const VANILLA = '#F4EDEA';
const PAGE_BG = 'var(--bg-page)';

export default function DashboardPage(props: PageProps) {
  const { modules, problems } = props.data as any;
  const moduleInfoById = modules.edges.reduce((acc, cur) => {
    const id = cur.node.frontmatter.id;
    const division = cur.node.fields?.division;
    if (!id || !division) return acc;
    acc[id] = {
      title: cur.node.frontmatter.title,
      section: division,
      url: `/${division}/${id}`,
    };
    return acc;
  }, {});
  const problemIDMap = React.useMemo(() => {
    // 1. problems in modules
    const res = problems.edges.reduce((acc, cur) => {
      const problem = cur.node;
      // ignore problems that don't have an associated module (extraProblems.json)
      if (problem.module) {
        const moduleId = problem.module.frontmatter.id;
        const moduleInfo = moduleInfoById[moduleId];
        if (!moduleInfo) {
          return acc;
        }
        if (!(problem.uniqueId in acc)) {
          acc[problem.uniqueId] = {
            label: `${problem.source}: ${problem.name}`,
            modules: [],
          };
        }
        acc[problem.uniqueId].modules.push({
          url: `${moduleInfo.url}/#problem-${problem.uniqueId}`,
          moduleId,
        });
      }
      return acc;
    }, {});

    return res;
  }, [problems, moduleInfoById]);
  const lastViewedModuleID = useLastViewedModule();
  const userProgressOnModules = useUserProgressOnModules();
  const userProgressOnProblems = useUserProgressOnProblems();
  const currentUser = useCurrentUser();
  const { consecutiveVisits } = useLastVisitInfo();
  const showIgnored = useShowIgnoredSetting();
  const { signIn } = useSignIn();

  const lastViewedModuleURL = moduleInfoById[lastViewedModuleID]?.url;
  const moduleTitles = React.useMemo(
    () =>
      Object.fromEntries(
        Object.entries(moduleInfoById).map(([id, info]) => [
          id,
          (info as { title: string }).title,
        ])
      ),
    [moduleInfoById]
  );
  const activeModules: ActiveItem[] = React.useMemo(() => {
    return Object.keys(userProgressOnModules)
      .filter(
        x =>
          (userProgressOnModules[x] === 'Reading' ||
            userProgressOnModules[x] === 'Practicing' ||
            userProgressOnModules[x] === 'Skipped' ||
            (showIgnored && userProgressOnModules[x] === 'Ignored')) &&
          moduleInfoById.hasOwnProperty(x)
      )
      .map(x => ({
        label: `${SECTION_LABELS[moduleInfoById[x].section]}: ${moduleInfoById[x].title}`,
        url: moduleInfoById[x].url,
        status: userProgressOnModules[x] as
          | 'Skipped'
          | 'Reading'
          | 'Practicing'
          | 'Ignored',
      }));
  }, [userProgressOnModules, showIgnored, moduleInfoById]);
  const activeProblems: ActiveItem[] = React.useMemo(() => {
    return Object.keys(userProgressOnProblems)
      .filter(
        x =>
          (userProgressOnProblems[x] === 'Reviewing' ||
            userProgressOnProblems[x] === 'Solving' ||
            userProgressOnProblems[x] === 'Skipped' ||
            (showIgnored && userProgressOnProblems[x] === 'Ignored')) &&
          problemIDMap.hasOwnProperty(x)
      )
      .map(x => ({
        label: problemIDMap[x].label,
        url: problemIDMap[x].modules[0].url,
        status: userProgressOnProblems[x] as
          | 'Reviewing'
          | 'Solving'
          | 'Skipped'
          | 'Ignored',
      }));
  }, [userProgressOnProblems, showIgnored]);

  const goals = useGoals();
  const solvedToday = useSolvedToday();
  const userDataLoaded = useIsUserDataLoaded();
  // With no module opened yet, the track and first module come from the
  // goals set in onboarding.
  const goalSection = goals.completedAt ? recommendSection(goals) : null;
  const goalModuleID = goalSection ? firstModuleOf(goalSection) : null;
  const goalModule = goalModuleID ? moduleInfoById[goalModuleID] : null;
  const lastViewedSection =
    moduleInfoById[lastViewedModuleID]?.section || goalSection || 'foundations';

  // New students (no goals, no progress) set up their goals first.
  React.useEffect(() => {
    if (
      userDataLoaded &&
      !goals.completedAt &&
      !goals.skipped &&
      Object.keys(userProgressOnModules).length === 0
    ) {
      navigate('/onboarding', { replace: true });
    }
  }, [userDataLoaded, goals, userProgressOnModules]);
  const moduleProgressIDs = Object.keys(moduleInfoById).filter(
    x => moduleInfoById[x].section === lastViewedSection
  );
  const allModulesProgressInfo = useModulesProgressInfo(moduleProgressIDs);

  const problemStatisticsIDs = React.useMemo(() => {
    return Object.keys(problemIDMap).filter(problemID =>
      problemIDMap[problemID].modules.some(
        (module: { url: string; moduleId: string }) =>
          moduleInfoById[module.moduleId]?.section === lastViewedSection
      )
    );
  }, [problemIDMap, lastViewedSection, moduleInfoById]);
  const allProblemsProgressInfo = useProblemsProgressInfo(problemStatisticsIDs);

  const [finishedRendering, setFinishedRendering] = React.useState(false);
  React.useEffect(() => {
    setFinishedRendering(true);
  }, []);

  const renderStatRow = (
    title: string,
    total: number,
    counts: {
      completed: number;
      inProgress: number;
      skipped: number;
      notStarted: number;
    }
  ) => {
    const percentComplete =
      total === 0 ? 0 : Math.round((counts.completed / total) * 100);
    const segment = (value: number) =>
      total === 0 ? 0 : (value / total) * 100;
    const parts = [
      { label: 'Completed', value: counts.completed, tone: 'done' },
      { label: 'In progress', value: counts.inProgress, tone: 'doing' },
      { label: 'Skipped', value: counts.skipped, tone: 'skip' },
      { label: 'Not started', value: counts.notStarted, tone: 'rest' },
    ];

    return (
      <div className="dash-stat">
        <div className="dash-stat-head">
          <h3>{title}</h3>
          <p>
            <strong>{percentComplete}%</strong> complete
            <span aria-hidden="true"> · </span>
            {total} total
          </p>
        </div>
        <div className="dash-stat-bar" aria-hidden="true">
          {parts.slice(0, 3).map(part => (
            <span
              key={part.tone}
              data-tone={part.tone}
              style={{ width: `${segment(part.value)}%` }}
            />
          ))}
        </div>
        <dl className="dash-stat-legend">
          {parts.map(part => (
            <div key={part.tone} data-tone={part.tone}>
              <dt>{part.label}</dt>
              <dd>{part.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  };

  return (
    <Layout>
      <SEO title="Dashboard" image={null} pathname={props.path} noIndex />

      <div
        data-page-tone="dark"
        className="ui-page min-h-screen px-0"
        style={
          {
            background: PAGE_BG,
            color: VANILLA,
          } as React.CSSProperties
        }
      >
        <TopNavigationBar linkLogoToIndex={true} redirectToDashboard={false} />

        {finishedRendering && (
          <main className="dash">
            <h1 className="sr-only">Dashboard</h1>
            {currentUser ? (
              <p className="dash-signed">
                Signed in as <i>{currentUser.email}</i>.
              </p>
            ) : (
              <div className="dash-signin">
                <p>
                  <strong>You&apos;re not signed in!</strong>{' '}
                  <span>
                    Track progress, unlock problem sets, and sync across
                    devices.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => signIn()}
                  className="btn btn-primary btn-sm"
                >
                  Save Progress
                </button>
              </div>
            )}

            <TrackFocus
              section={lastViewedSection as SectionID}
              lastViewedModuleID={lastViewedModuleID}
              continueURL={
                lastViewedModuleURL ||
                goalModule?.url ||
                '/foundations/fractions_percentages_proportions_p1'
              }
              continueLabel={
                lastViewedModuleURL
                  ? `Continue: ${moduleInfoById[lastViewedModuleID]?.title}`
                  : goalModule
                    ? `Start: ${goalModule.title}`
                    : 'Start: Fractions, Proportions and Percentage Conversions!'
              }
              goals={goals}
              solvedToday={solvedToday}
              progress={userProgressOnModules}
              moduleTitles={moduleTitles}
              streak={consecutiveVisits}
            />

            <div className="dash-row">
              <section className="dash-wide">
                <h2 className="dash-h2">Activity</h2>
                <Activity />
              </section>
              <section>
                <h2 className="dash-h2">Active items</h2>
                <div className="space-y-4">
                  {activeProblems.length > 0 && (
                    <ActiveItems type="problems" items={activeProblems} />
                  )}
                  {activeModules.length > 0 && (
                    <ActiveItems type="modules" items={activeModules} />
                  )}
                  {activeProblems.length === 0 &&
                    activeModules.length === 0 && (
                      <p className="dash-empty">
                        No active problems or modules yet.
                      </p>
                    )}
                </div>
              </section>
            </div>

            <div className="dash-row">
              <section className="dash-wide">
                <h2 className="dash-h2">Statistics</h2>
                <div className="dash-card dash-stats">
                  {renderStatRow(
                    `Modules Progress - ${SECTION_LABELS[lastViewedSection]}`,
                    moduleProgressIDs.length,
                    allModulesProgressInfo
                  )}
                  {renderStatRow(
                    `Problems Progress - ${SECTION_LABELS[lastViewedSection]}`,
                    Object.keys(problemStatisticsIDs).length,
                    allProblemsProgressInfo
                  )}
                </div>
              </section>
              <section>
                <h2 className="dash-h2">Streak</h2>
                <DailyStreak streak={consecutiveVisits} />
              </section>
            </div>
          </main>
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
      edges {
        node {
          frontmatter {
            title
            id
          }
          fields {
            division
          }
        }
      }
    }
    problems: allProblemInfo {
      edges {
        node {
          uniqueId
          name
          source
          module {
            frontmatter {
              id
            }
          }
        }
      }
    }
  }
`;
