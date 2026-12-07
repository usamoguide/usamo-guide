import { graphql, navigate, PageProps } from 'gatsby';
import * as React from 'react';
import { SECTION_LABELS, SectionID } from '../../content/ordering';
import ActiveItems, { ActiveItem } from '../components/Dashboard/ActiveItems';
import Activity from '../components/Dashboard/Activity';
import DailyStreak from '../components/Dashboard/DailyStreak';
import Card from '../components/Dashboard/DashboardCard';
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
const TEXT_SECONDARY = 'rgba(244, 237, 234, 0.72)';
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

  const renderStatsTile = (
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

    return (
      <Card>
        <div className="px-4 py-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3
                className="text-lg leading-6 font-medium"
                style={{ color: VANILLA }}
              >
                {title}
              </h3>
              <p className="mt-1 text-sm" style={{ color: TEXT_SECONDARY }}>
                {total} total
              </p>
            </div>
            <div
              className="rounded-lg px-4 py-3 text-center"
              style={{ background: 'rgba(244, 237, 234, 0.10)' }}
            >
              <div
                className="text-2xl font-semibold"
                style={{ color: VANILLA }}
              >
                {percentComplete}%
              </div>
              <div
                className="text-xs font-medium uppercase"
                style={{ color: TEXT_SECONDARY }}
              >
                Complete
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span
                className="flex items-center gap-2"
                style={{ color: TEXT_SECONDARY }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: 'rgba(244, 237, 234, 0.45)' }}
                />
                Completed
              </span>
              <span className="font-medium" style={{ color: VANILLA }}>
                {counts.completed}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span
                className="flex items-center gap-2"
                style={{ color: TEXT_SECONDARY }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: 'rgba(255, 55, 100, 0.45)' }}
                />
                In progress
              </span>
              <span className="font-medium" style={{ color: VANILLA }}>
                {counts.inProgress}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span
                className="flex items-center gap-2"
                style={{ color: TEXT_SECONDARY }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: 'rgba(244, 237, 234, 0.45)' }}
                />
                Skipped
              </span>
              <span className="font-medium" style={{ color: VANILLA }}>
                {counts.skipped}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span
                className="flex items-center gap-2"
                style={{ color: TEXT_SECONDARY }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: 'rgba(210, 212, 200, 0.6)' }}
                />
                Not started
              </span>
              <span className="font-medium" style={{ color: VANILLA }}>
                {counts.notStarted}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div
              className="flex h-2 overflow-hidden rounded-full"
              style={{ background: 'rgba(244, 237, 234, 0.16)' }}
            >
              <div
                style={{
                  width: `${segment(counts.completed)}%`,
                  background: 'var(--brand-red)',
                }}
                className="h-2"
              />
              <div
                style={{
                  width: `${segment(counts.inProgress)}%`,
                  background: 'rgba(255, 55, 100, 0.45)',
                }}
                className="h-2"
              />
              <div
                style={{
                  width: `${segment(counts.skipped)}%`,
                  background: 'rgba(244, 237, 234, 0.45)',
                }}
                className="h-2"
              />
              <div
                style={{
                  width: `${segment(counts.notStarted)}%`,
                  background: 'rgba(210, 212, 200, 0.6)',
                }}
                className="h-2"
              />
            </div>
          </div>
        </div>
      </Card>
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
          <main className="pb-12">
            <h1 className="sr-only">Dashboard</h1>
            <div className="mx-auto mb-4 max-w-screen-2xl">
              <div className="pt-4 pb-6 lg:px-4">
                <div className="mb-4 flex flex-wrap">
                  <div className="w-full text-center">
                    {currentUser ? (
                      <>
                        Signed in as <i>{currentUser.email}</i>.
                      </>
                    ) : (
                      <div
                        className="w-full rounded-2xl px-5 py-3 text-left"
                        style={{
                          background: 'rgba(244, 237, 234, 0.05)',
                          border: '1px solid var(--border)',
                          color: 'var(--brand-cream)',
                        }}
                      >
                        <div className="flex w-full flex-wrap items-center gap-x-5 gap-y-3">
                          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
                            <div className="text-base font-semibold">
                              You&apos;re not signed in!
                            </div>
                            <div
                              className="text-sm"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              Track progress, unlock problem sets, and sync
                              across devices.
                            </div>
                            <button
                              type="button"
                              onClick={() => signIn()}
                              className="btn btn-primary btn-sm"
                            >
                              Save Progress
                            </button>
                          </div>
                          <img
                            src="/images/cryingmascot.png"
                            alt="Crying mascot"
                            className="hidden h-12 w-auto shrink-0 object-contain sm:block"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="mx-auto mb-12 max-w-screen-2xl px-4 sm:px-6 lg:px-4">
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
            </div>
            <div className="mx-auto mb-8 max-w-screen-2xl px-4 sm:px-6 lg:px-4">
              <div className="grid gap-8 lg:grid-cols-3">
                <section className="lg:col-span-2">
                  <h2
                    className="text-2xl leading-tight font-semibold tracking-[-0.02em]"
                    style={{ color: VANILLA }}
                  >
                    Activity
                  </h2>
                  <Activity />
                </section>
                <section className="lg:col-span-1">
                  <h2
                    className="text-2xl leading-tight font-semibold tracking-[-0.02em]"
                    style={{ color: VANILLA }}
                  >
                    Active items
                  </h2>
                  <div className="mt-4 space-y-6">
                    {activeProblems.length > 0 && (
                      <ActiveItems type="problems" items={activeProblems} />
                    )}
                    {activeModules.length > 0 && (
                      <ActiveItems type="modules" items={activeModules} />
                    )}
                    {activeProblems.length === 0 &&
                      activeModules.length === 0 && (
                        <Card>
                          <div
                            className="px-4 py-5 text-sm sm:p-6"
                            style={{ color: TEXT_SECONDARY }}
                          >
                            No active problems or modules yet.
                          </div>
                        </Card>
                      )}
                  </div>
                </section>
              </div>
            </div>
            <header>
              <div className="mx-auto max-w-screen-2xl px-8">
                <h2
                  className="text-2xl leading-tight font-semibold tracking-[-0.02em]"
                  style={{ color: VANILLA }}
                >
                  Statistics
                </h2>
              </div>
            </header>
            <div className="mx-auto max-w-screen-2xl">
              <div className="space-y-8 px-8 py-4 lg:grid lg:grid-cols-2 lg:gap-8 lg:space-y-0 lg:px-8">
                <div className="space-y-8">
                  {renderStatsTile(
                    `Modules Progress - ${SECTION_LABELS[lastViewedSection]}`,
                    moduleProgressIDs.length,
                    allModulesProgressInfo
                  )}
                </div>
                <div className="space-y-8">
                  {renderStatsTile(
                    `Problems Progress - ${SECTION_LABELS[lastViewedSection]}`,
                    Object.keys(problemStatisticsIDs).length,
                    allProblemsProgressInfo
                  )}
                </div>
                <DailyStreak streak={consecutiveVisits} />
              </div>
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
