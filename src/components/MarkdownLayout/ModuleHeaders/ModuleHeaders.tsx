import { Link } from 'gatsby';
import * as React from 'react';
import { useContext } from 'react';
import { SECTION_LABELS } from '../../../../content/ordering';
import { useMarkdownLayout } from '../../../context/MarkdownLayoutContext';
import { useMarkdownProblems } from '../../../context/MarkdownProblemListsContext';
import { ProblemSolutionContext } from '../../../context/ProblemSolutionContext';
import { ModuleInfo, ModuleLinkInfo, TOCHeading } from '../../../models/module';
import { getProblemURL } from '../../../models/problem';
import { useProblemsProgressInfo } from '../../../utils/getProgressInfo';
import {
  classifyHeading,
  SECTION_KINDS,
  SectionKind,
} from '../../../utils/sectionKinds';
import { ClientOnly } from '../../ClientOnly';
import { DashboardProgressSmall } from '../../Dashboard/DashboardProgress';
import { Frequency } from '../../Frequency';
import MarkCompleteButton from '../MarkCompleteButton';

/*
  The module's anatomy, read from its section headings: how many concepts,
  examples, pitfalls... it holds, each in its kind's icon and hue, plus the
  real number of practice problems. Gives every lesson the same at-a-glance
  shape before the reader starts.
*/
const KIND_ORDER: SectionKind[] = [
  'overview',
  'concept',
  'example',
  'strategy',
  'pitfall',
  'practice',
  'notes',
];

function ModuleAnatomy({
  tableOfContents,
  problemCount,
}: {
  tableOfContents: TOCHeading[];
  problemCount: number;
}): JSX.Element | null {
  const top = Math.min(...tableOfContents.map(h => h.depth));
  const counts = new Map<SectionKind, number>();
  for (const heading of tableOfContents) {
    if (heading.depth !== top) continue;
    const kind = classifyHeading(heading.value);
    if (kind) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  if (problemCount > 0) counts.set('practice', problemCount);
  const kinds = KIND_ORDER.filter(kind => counts.has(kind));
  if (kinds.length < 2) return null;
  return (
    <ul className="module-anatomy" aria-label="What this module covers">
      {kinds.map(kind => {
        const n = counts.get(kind)!;
        const meta = SECTION_KINDS[kind];
        const text =
          kind === 'practice' && problemCount > 0
            ? `${n} practice problem${n === 1 ? '' : 's'}`
            : n > 1 && meta.plural !== meta.label
              ? `${n} ${meta.plural.toLowerCase()}`
              : meta.label;
        return <li key={kind}>{text}</li>;
      })}
    </ul>
  );
}

export default function ModuleHeaders({
  moduleLinks,
  tableOfContents = [],
}: {
  moduleLinks: ModuleLinkInfo[];
  tableOfContents?: TOCHeading[];
}): JSX.Element {
  const {
    markdownLayoutInfo: markdownData,
    moduleProgress,
    handleCompletionChange,
  } = useMarkdownLayout();

  let problemIDs = [] as string[];
  // this is for modules
  try {
    const markdownProblems = useMarkdownProblems();
    if (markdownData instanceof ModuleInfo) {
      problemIDs = markdownProblems.map(problem => problem.uniqueId);
    }
  } catch (e) {
    console.log(e);
  }
  const problemsProgressInfo = useProblemsProgressInfo(problemIDs);

  // this is for solutions
  const problemSolutionContext = useContext(ProblemSolutionContext);
  const problem = problemSolutionContext?.problem;

  // either prerequisites for modules or appears in for problems
  let moduleHeaderLinks: { label: string; url?: string }[];
  if (markdownData instanceof ModuleInfo) {
    moduleHeaderLinks = (markdownData.prerequisites || []).map(prereq => {
      const moduleLink = moduleLinks.find(x => x.id === prereq);
      return moduleLink
        ? {
            label: `${SECTION_LABELS[moduleLink.section]} - ${
              moduleLink.title
            }`,
            url: moduleLink.url,
          }
        : {
            label: prereq,
          };
    });
  } else {
    // this is displayed within a problem solution
    if (!problemSolutionContext) {
      throw new Error(
        'ModuleHeader is being used to render a problem; ProblemSolutionContext must be defined'
      );
    }
    const modulesThatHaveProblem =
      problemSolutionContext.modulesThatHaveProblem;
    moduleHeaderLinks = modulesThatHaveProblem.map(module => {
      const moduleLink = moduleLinks.find(x => x.id === module.id);
      if (!moduleLink) {
        return {
          label: module.title,
        };
      }
      return {
        label: `${SECTION_LABELS[moduleLink.section]} - ${module.title}`,
        url: `${moduleLink.url}#problem-${problem!.uniqueId}`,
      };
    });
  }

  return (
    <ClientOnly>
      <>
        {markdownData instanceof ModuleInfo &&
          markdownData.frequency !== null && (
            <div className="px-0.5">
              <div className="mb-4 space-y-1 sm:flex sm:items-center sm:justify-between sm:space-y-0">
                <Frequency frequency={markdownData.frequency} />
                {problemIDs.length > 0 && (
                  <DashboardProgressSmall
                    {...problemsProgressInfo}
                    total={problemIDs.length}
                  />
                )}
              </div>
            </div>
          )}
        <div className="mb-4 sm:flex sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] sm:text-6xl">
              {markdownData.title}
            </h1>
            {markdownData.author && (
              <p className={`dark:text-dark-med-emphasis mt-1 text-gray-500`}>
                Author
                {markdownData.author.indexOf(',') !== -1 ? 's' : ''}:{' '}
                {markdownData.author}
              </p>
            )}
            {markdownData.contributors && (
              <p
                className={`dark:text-dark-med-emphasis text-xs text-gray-500`}
              >
                Contributor
                {markdownData.contributors.indexOf(',') !== -1 ? 's' : ''}:{' '}
                {markdownData.contributors}
              </p>
            )}
          </div>
          {markdownData instanceof ModuleInfo && (
            <div className="ml-4 hidden lg:flex lg:shrink-0">
              <ClientOnly>
                <MarkCompleteButton
                  state={moduleProgress}
                  onChange={handleCompletionChange}
                />
              </ClientOnly>
            </div>
          )}
          {/* {markdownData instanceof ModuleInfo &&
            `Last Updated: ${time_ago(markdownData.gitAuthorTime)}`
          } */}
        </div>

        {/*{moduleHeaderLinks?.length > 0 && (*/}
        {/*  <ModuleHeadersLinkList*/}
        {/*    title={*/}
        {/*      markdownData instanceof ModuleInfo ? 'Prerequisites' : 'Appears In'*/}
        {/*    }*/}
        {/*    links={moduleHeaderLinks}*/}
        {/*  />*/}
        {/*)}*/}

        {markdownData instanceof ModuleInfo && markdownData.description && (
          <p className="mb-5 max-w-[40rem] text-[1.0625rem] leading-relaxed text-[var(--text-secondary)] italic">
            {markdownData.description}
          </p>
        )}

        {markdownData instanceof ModuleInfo && (
          <ModuleAnatomy
            tableOfContents={tableOfContents}
            problemCount={problemIDs.length}
          />
        )}

        {markdownData instanceof ModuleInfo &&
        moduleHeaderLinks?.length > 0 ? (
          <p className="module-prereqs">
            <span className="module-prereqs-label">Prerequisites</span>
            {moduleHeaderLinks.map(link =>
              link.url ? (
                <a key={link.url} href={link.url}>
                  {link.label}
                </a>
              ) : (
                <span key={link.label}>{link.label}</span>
              )
            )}
          </p>
        ) : moduleHeaderLinks?.length > 0 || problem ? (
          <div className="mb-4 rounded-md border border-transparent bg-gray-50 px-4 py-5 sm:p-6 dark:border-[var(--border)] dark:bg-white/[0.03]">
            {moduleHeaderLinks?.length > 0 && (
              <div>
                <h2 className="my-0 text-sm leading-5 font-medium text-gray-800 dark:text-gray-200">
                  {markdownData instanceof ModuleInfo
                    ? 'Prerequisites'
                    : 'Appears In'}
                </h2>
                <div className="no-y-margin mt-1 text-sm leading-5 text-gray-700 dark:text-gray-300">
                  <ul className="list-inside list-disc space-y-1 pl-3">
                    {moduleHeaderLinks.map(link => (
                      <li key={link.url ?? link.label}>
                        {link.url ? (
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-black underline dark:text-gray-200"
                          >
                            {link.label}
                          </a>
                        ) : (
                          <span className="text-black dark:text-gray-200">
                            {link.label}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {problem && (
              <div>
                {moduleHeaderLinks?.length > 0 && (
                  <div className="h-4 sm:h-6" />
                )}
                <Link
                  to={getProblemURL(problem)}
                  className="my-0 inline-flex items-center text-sm font-medium text-gray-800 hover:text-gray-900 dark:text-gray-200 dark:hover:text-gray-100"
                >
                  View problem →
                </Link>
              </div>
            )}
          </div>
        ) : null}
      </>
    </ClientOnly>
  );
}
