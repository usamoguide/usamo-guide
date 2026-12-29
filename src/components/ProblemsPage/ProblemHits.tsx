import { Link } from 'gatsby';
import { BaseHit, Hit } from 'instantsearch.js';
import { ArrowUpRight } from 'lucide-react';
import * as React from 'react';
import { Highlight, useHits } from 'react-instantsearch';
import { useBlindMode } from '../../context/BlindModeContext';
import { ConfettiProvider } from '../../context/ConfettiContext';
import {
  useHideDifficultySetting,
  useHideModulesSetting,
  useShowTagsSetting,
} from '../../context/UserDataContext/properties/simpleProperties';
import { useUserProgressOnProblems } from '../../context/UserDataContext/properties/userProgress';
import {
  AlgoliaProblemInfo,
  getProblemURL,
  ProblemInfo,
  ProblemProgress,
} from '../../models/problem';
import DifficultyBox from '../DifficultyBox';
import Info from '../markdown/Info';
import ProblemStatusCheckbox from '../markdown/ProblemsList/ProblemStatusCheckbox';

type AlgoliaProblemInfoHit = Hit<BaseHit> & AlgoliaProblemInfo;
interface ProblemHitProps {
  hit: AlgoliaProblemInfoHit;
}

function ProblemHit({ hit }: ProblemHitProps) {
  const hideDifficulty = useHideDifficultySetting();
  const showTags = useShowTagsSetting();
  const hideModules = useHideModulesSetting();
  const { isBlindMode } = useBlindMode();
  const problemModules = hit.problemModules ?? [];

  const problem = hit as unknown as ProblemInfo;
  problem.uniqueId = hit.objectID;

  const solutionLink =
    hit.solution && hit.solution.kind === 'link' ? hit.solution : null;

  const problemUrl = getProblemURL({
    source: hit.source,
    name: hit.name,
    uniqueId: hit.objectID,
  });

  const openProblemInNewTab = () => {
    window.open(problemUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      onClick={openProblemInNewTab}
      role="link"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProblemInNewTab();
        }
      }}
      className="problem-hit"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="problem-hit-source">{hit.source}</p>
          <p className="problem-hit-name">
            <Highlight hit={hit} attribute="name" />
            {hit.isStarred && (
              <svg
                className="list-table-star ml-1.5 inline-block align-[-0.05em]"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-label="Starred"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            )}
          </p>
        </div>
        <div onClick={e => e.stopPropagation()} className="flex-none">
          <ConfettiProvider>
            <ProblemStatusCheckbox problem={problem} size="small" />
          </ConfettiProvider>
        </div>
      </div>

      {!hideModules && !isBlindMode && problemModules.length > 0 && (
        <div className="problem-hit-modules">
          <span>Appears In:</span>{' '}
          {problemModules.map(
            ({ id: moduleID, title: moduleLabel, section }, index) => (
              <React.Fragment key={moduleID}>
                {index > 0 && ', '}
                {section ? (
                  <Link
                    onClick={e => e.stopPropagation()}
                    to={`/${section}/${moduleID}/#problem-${hit.objectID}`}
                  >
                    {moduleLabel}
                  </Link>
                ) : (
                  moduleLabel
                )}
              </React.Fragment>
            )
          )}
        </div>
      )}

      {showTags && hit.tags && hit.tags.length > 0 && (
        <p className="problem-hit-tags">{hit.tags.join(' · ')}</p>
      )}

      <div className="problem-hit-foot">
        {!hideDifficulty ? (
          <DifficultyBox difficulty={hit.difficulty} problem={hit} />
        ) : (
          <span />
        )}
        {solutionLink && (
          <a
            onClick={e => e.stopPropagation()}
            href={solutionLink.url}
            target="_blank"
            rel="noreferrer"
            className="problem-hit-solution"
          >
            View Solution
            <ArrowUpRight aria-hidden="true" strokeWidth={2} />
          </a>
        )}
      </div>
    </div>
  );
}

export default function ProblemHits({ shuffle, random }) {
  const { hits } = useHits() as { hits: AlgoliaProblemInfoHit[] };
  const [displayHits, setDisplayHits] =
    React.useState<AlgoliaProblemInfoHit[]>(hits);
  const userProgressOnProblems = useUserProgressOnProblems();

  function shuffleArr(arr) {
    const nArr = [...arr];
    let l = nArr.length;

    while (l > 0) {
      const i = Math.floor(Math.random() * l--);
      [nArr[l], nArr[i]] = [nArr[i], nArr[l]];
    }

    return nArr;
  }

  React.useEffect(() => {
    if (shuffle) {
      setDisplayHits(shuffleArr(hits));
    } else {
      setDisplayHits(hits);
    }
  }, [shuffle, hits]);

  React.useEffect(() => {
    if (random) {
      const unsolvedPaths: string[] = [];
      for (const h of hits) {
        const status: ProblemProgress =
          userProgressOnProblems[String(h.objectID)] || 'Not Attempted';
        if (status === 'Not Attempted') {
          unsolvedPaths.push(
            getProblemURL({
              source: h.source,
              name: h.name,
              uniqueId: h.objectID,
            })
          );
        }
      }

      if (unsolvedPaths.length > 0) {
        window.open(
          unsolvedPaths[Math.floor(Math.random() * unsolvedPaths.length)],
          '_blank',
          'noopener,noreferrer'
        );
      }
    }
  }, [random]);

  if (!hits.length || !displayHits.length) {
    return (
      <Info title="No Problems Found">
        No problems were found matching your search criteria. Try changing your
        search or filters.
      </Info>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {displayHits.map(hit => (
        <ProblemHit hit={hit} key={hit.objectID} />
      ))}
    </div>
  );
}
