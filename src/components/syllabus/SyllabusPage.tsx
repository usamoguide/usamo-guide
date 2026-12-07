import { Link } from 'gatsby';
import * as React from 'react';
import {
  SECTION_LABELS,
  SECTION_SEO_DESCRIPTION,
  SECTION_SEO_TITLES,
  SectionID,
} from '../../../content/ordering';
import { DISCORD_URL } from '../../constants/links';
import { useLastViewedModule } from '../../context/UserDataContext/properties/simpleProperties';
import { useUserProgressOnModules } from '../../context/UserDataContext/properties/userProgress';
import { ModuleFrequency, ModuleLinkInfo } from '../../models/module';
import {
  useModulesProgressInfo,
  useProblemsProgressInfo,
} from '../../utils/getProgressInfo';
import { getModulesForDivision } from '../../utils/utils';
import DashboardProgress, {
  DashboardProgressSmall,
} from '../Dashboard/DashboardProgress';
import Layout from '../layout';
import SEO from '../seo';
import TopNavigationBar from '../TopNavigationBar/TopNavigationBar';
import ModuleLink from './ModuleLink';
import ModuleStatusSelect from './ModuleStatusSelect';
import TrackField from './TrackField';

const SECTION_DESCRIPTION: { [key in SectionID]: React.ReactNode } = {
  general: (
    <>
      New to olympiad math, or to this guide? Start here: how the guide works,
      how contest pathways work in the US and around the world, and how to
      practice effectively.
      <br />
      Everything here applies wherever you compete, all the way to the IMO.
    </>
  ),
  foundations: (
    <>
      Build your core toolbox first: algebra, geometry, counting, and number
      theory fundamentals that show up across AMC and early AIME problems.
      <br />
      Focus on understanding patterns and writing clean solutions before moving
      on.
    </>
  ),
  intermediate: (
    <>
      Strengthen problem-solving depth with multi-step AIME-style techniques,
      including functional equations, inequalities, advanced counting, and
      richer geometry.
      <br />
      This stage is about speed plus rigor: solve accurately under time
      pressure.
    </>
  ),
  advanced: (
    <>
      Tackle olympiad-level ideas and harder AIME/USAMO crossover topics such as
      advanced number theory, geometry transformations, and deep algebraic
      methods.
      <br />
      Expect longer chains of reasoning and proof-oriented structure.
    </>
  ),
  usamo: (
    <>
      Prepare specifically for proof-based olympiad rounds with guided practice
      in construction, invariants, and elegant argument design.
      <br />
      Emphasis is on clarity, correctness, and full-solution communication.
    </>
  ),
};

type SyllabusPageProps = {
  data: Queries.SyllabusQuery;
  division: SectionID;
  path: string;
};

export default function SyllabusPage({
  data,
  division,
  path,
}: SyllabusPageProps) {
  const isFoundations = division === 'foundations';

  const allModules = data.modules.nodes.reduce(
    (acc, cur) => {
      acc[cur.frontmatter.id] = cur;
      return acc;
    },
    {} as { [key: string]: (typeof data.modules.nodes)[0] }
  );

  const section = getModulesForDivision(allModules, division);

  const moduleIDs = section.reduce((acc, cur) => {
    const ids = cur.items
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map(x => x.frontmatter.id);
    return [...acc, ...ids];
  }, [] as string[]);
  const moduleProgressInfo = useModulesProgressInfo(moduleIDs);

  const problemIDs = [
    ...new Set(data.problems.nodes.map(x => x.uniqueId) as string[]),
  ];
  const problemsProgressInfo = useProblemsProgressInfo(problemIDs);
  const problemIDsByModule = React.useMemo(() => {
    const byModule: Record<string, string[]> = {};
    data.problems.nodes.forEach(problem => {
      const id = problem.module?.frontmatter.id;
      if (!id) return;
      (byModule[id] ??= []).includes(problem.uniqueId) ||
        byModule[id].push(problem.uniqueId);
    });
    return byModule;
  }, [data.problems.nodes]);

  // Determine if the user has started any module in this division
  const userProgressOnModules = useUserProgressOnModules();
  const hasStarted = moduleIDs.some(
    id =>
      userProgressOnModules[id] && userProgressOnModules[id] !== 'Not Started'
  );

  // Build per-module URLs for this division: /{division}/{id}
  const firstModuleURL =
    moduleIDs.length > 0 ? `/${division}/${moduleIDs[0]}` : '/dashboard';

  // Last viewed module URL — only use it if it belongs to this division
  const lastViewedModuleID = useLastViewedModule();
  const lastViewedModuleURL =
    lastViewedModuleID && moduleIDs.includes(lastViewedModuleID)
      ? `/${division}/${lastViewedModuleID}`
      : null;

  // The button destination: prefer last-viewed in this division, else first module
  const continueLearningURL = lastViewedModuleURL || firstModuleURL;

  const useProgressBarForCategory = (category: (typeof section)[0]) => {
    const categoryModuleIDs = category.items
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map(module => module.frontmatter.id);
    const categoryProblemIDs = data.problems.nodes
      .filter(x => categoryModuleIDs.includes(x.module?.frontmatter.id ?? ''))
      .map(x => x.uniqueId);
    const categoryProblemsProgressInfo =
      useProblemsProgressInfo(categoryProblemIDs);
    return (
      categoryProblemIDs.length > 1 && (
        <DashboardProgressSmall
          {...categoryProblemsProgressInfo}
          total={categoryProblemIDs.length}
        />
      )
    );
  };

  return (
    <Layout>
      <SEO
        title={SECTION_SEO_TITLES[division]}
        description={SECTION_SEO_DESCRIPTION[division]}
        image={null}
        pathname={path}
      />
      <div className="relative min-h-screen overflow-hidden bg-[var(--bg-page)]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 opacity-20">
            <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="syllabus-grid-pattern"
                  width="50"
                  height="50"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 50 0 L 0 0 0 50"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    className="text-[var(--accent)]/30"
                  />
                </pattern>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="url(#syllabus-grid-pattern)"
              />
            </svg>
          </div>
        </div>

        <TopNavigationBar />

        <main>
          <div
            className="syl-hero relative py-12 sm:py-16"
            data-track={division}
          >
            <TrackField division={division} />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h1 className="mb-6 text-center text-5xl leading-10 font-semibold tracking-tight text-[#F4EDEA] sm:leading-none md:text-6xl lg:max-w-xl lg:text-left">
                {SECTION_LABELS[division]}
              </h1>
              <p className="mx-auto mb-8 max-w-4xl text-center text-[#F4EDEA]/90 sm:mb-10 lg:mx-0 lg:max-w-xl lg:text-left">
                {SECTION_DESCRIPTION[division]}
              </p>

              {(division === 'advanced' || division === 'usamo') && (
                <div className="mx-auto mb-8 max-w-4xl rounded-2xl bg-[var(--card-bg)] px-6 py-4 text-center lg:mx-0 lg:max-w-xl lg:text-left">
                  <p className="text-sm font-semibold text-[var(--accent)] sm:text-base">
                    This section is currently under development. The content you
                    see here is filler for now.
                  </p>
                </div>
              )}

              <p className="syl-stats">
                <span>
                  <strong>{section.length}</strong> chapters
                </span>
                <span>
                  <strong>{moduleIDs.length}</strong> modules
                </span>
                <span>
                  <strong>{problemIDs.length}</strong> practice problems
                </span>
              </p>

              <div className="mb-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <Link
                  to={continueLearningURL}
                  className="btn btn-primary btn-lg"
                >
                  {hasStarted ? 'Continue Learning' : 'Start Learning'}
                </Link>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-lg"
                >
                  Join Community
                </a>
              </div>

              {hasStarted && (
                <div className="mx-auto grid max-w-2xl gap-8 lg:max-w-full lg:grid-cols-2">
                  <div className="rounded-xl bg-[var(--card-bg)] backdrop-blur sm:rounded-2xl">
                    <div className="px-4 py-5 sm:p-6">
                      <h3 className="text-lg leading-6 font-semibold text-[#F4EDEA]">
                        Modules Progress
                      </h3>
                      <div className="mt-6">
                        <DashboardProgress
                          {...moduleProgressInfo}
                          total={moduleIDs.length}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[var(--card-bg)] backdrop-blur sm:rounded-2xl">
                    <div className="px-4 py-5 sm:p-6">
                      <h3 className="text-lg leading-6 font-semibold text-[#F4EDEA]">
                        Problems Progress
                      </h3>
                      <div className="mt-6">
                        <DashboardProgress
                          {...problemsProgressInfo}
                          total={problemIDs.length}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="syl-chapters">
            {section.map((category, c) => {
              const items = category.items.filter(
                (x): x is NonNullable<typeof x> => Boolean(x)
              );
              return (
                <section
                  key={category.name}
                  className="syl-chapter"
                  aria-labelledby={`chapter-${c}`}
                >
                  <div className="syl-chapter-head">
                    <span className="syl-chapter-n" aria-hidden="true">
                      {String(c + 1).padStart(2, '0')}
                    </span>
                    <h2 id={`chapter-${c}`} className="syl-chapter-title">
                      {category.name}
                    </h2>
                    <p className="syl-chapter-desc">{category.description}</p>
                    <div className="syl-chapter-progress">
                      {/* eslint-disable-next-line react-hooks/rules-of-hooks */}
                      {useProgressBarForCategory(category)}
                    </div>
                    <span className="syl-chapter-count">
                      {items.length} module{items.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <ol className="syl-modules">
                    {items.map((item, i) => (
                      <li key={item.frontmatter.id} className="syl-item">
                        <ModuleStatusSelect
                          moduleID={item.frontmatter.id}
                          title={item.frontmatter.title}
                        />
                        <ModuleLink
                          index={`${c + 1}.${i + 1}`}
                          problemIDs={problemIDsByModule[item.frontmatter.id]}
                          link={
                            new ModuleLinkInfo(
                              item.frontmatter.id,
                              division,
                              item.frontmatter.title,
                              item.frontmatter.description,
                              item.frontmatter.frequency as ModuleFrequency,
                              item.isIncomplete,
                              [],
                              item.fields?.gitAuthorTime
                            )
                          }
                        />
                      </li>
                    ))}
                  </ol>
                </section>
              );
            })}
          </div>
        </main>
      </div>
    </Layout>
  );
}
