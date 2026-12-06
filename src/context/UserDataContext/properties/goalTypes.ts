// Kept apart from goals.ts so UserDataContext can import the types without a
// cycle (goals.ts imports the context's hooks).
export type GoalTarget = 'amc8' | 'amc10' | 'aime' | 'usamo' | 'fun';
export type GoalLevel = 'new' | 'some' | 'aime' | 'olympiad';

export type Goals = {
  target: GoalTarget | null;
  level: GoalLevel | null;
  /** problems to solve each day */
  dailyProblems: number | null;
  /** when onboarding was finished (timestamp), or null */
  completedAt: number | null;
  /** onboarding was closed without finishing */
  skipped: boolean;
};

export const EMPTY_GOALS: Goals = {
  target: null,
  level: null,
  dailyProblems: null,
  completedAt: null,
  skipped: false,
};
