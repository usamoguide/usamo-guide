import MODULE_ORDERING, { SectionID } from '../../../../content/ordering';
import { UserData } from '../UserDataContext';
import { EMPTY_GOALS, GoalLevel, Goals, GoalTarget } from './goalTypes';
import { createSimpleUserDataMutation, createUserDataGetter } from './hooks';

export * from './goalTypes';

export const useGoals = createUserDataGetter(
  userData => userData.goals ?? EMPTY_GOALS
);

export const useSetGoals = createSimpleUserDataMutation(
  (userData: UserData, goals: Partial<Goals>) => ({
    goals: { ...(userData.goals ?? EMPTY_GOALS), ...goals },
  })
);

const SECTION_RANK: SectionID[] = [
  'foundations',
  'intermediate',
  'advanced',
  'usamo',
];

const LEVEL_SECTION: Record<GoalLevel, SectionID> = {
  new: 'foundations',
  some: 'intermediate',
  aime: 'advanced',
  olympiad: 'usamo',
};

// The furthest track that still serves the target.
const TARGET_CAP: Record<GoalTarget, SectionID> = {
  amc8: 'foundations',
  amc10: 'intermediate',
  aime: 'advanced',
  usamo: 'usamo',
  fun: 'usamo',
};

/** Where to start: the track that fits the student's level, capped by the target. */
export function recommendSection(goals: Goals): SectionID {
  const level = LEVEL_SECTION[goals.level ?? 'new'];
  const cap = TARGET_CAP[goals.target ?? 'fun'];
  const rank = Math.min(SECTION_RANK.indexOf(level), SECTION_RANK.indexOf(cap));
  return SECTION_RANK[rank];
}

/** The first module of a track, in syllabus order. */
export function firstModuleOf(section: SectionID): string | null {
  return MODULE_ORDERING[section]?.[0]?.items?.[0] ?? null;
}

/** Problems marked Solved today (local time), each counted once. */
export function solvedToday(userData: UserData, now = Date.now()): number {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const ids = new Set<string>();
  for (const entry of userData.userProgressOnProblemsActivity ?? []) {
    if (
      entry.timestamp >= start.getTime() &&
      entry.problemProgress === 'Solved'
    )
      {ids.add(entry.problemID);}
  }
  return ids.size;
}

export const useSolvedToday = createUserDataGetter(userData =>
  solvedToday(userData)
);
