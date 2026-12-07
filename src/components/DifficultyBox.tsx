import * as React from 'react';
import { ProblemDifficulty } from '../models/problem';
import TextTooltip from './Tooltip/TextTooltip';

/*
  Difficulty as a measurement, not a coloured chip: four rising bars fill and
  warm from cream to red as problems get harder, beside the plain label.
  Styles: .difficulty in src/styles/components.css.
*/
export const difficultyLevel: Record<ProblemDifficulty | 'Medium', number> = {
  'N/A': 0,
  'Very Easy': 1,
  Easy: 2,
  Normal: 3,
  // Some problem sets use Medium; it sits at the Normal tier.
  Medium: 3,
  Hard: 4,
  'Very Hard': 5,
  Insane: 6,
};

// Kept for callers that still colour by tier.
export const difficultyClasses = {
  'N/A': 'text-[rgba(244,237,234,0.64)]',
  'Very Easy': 'text-[rgba(244,237,234,0.72)]',
  Easy: 'text-[#f4edea]',
  Normal: 'text-[#f4edea]',
  Medium: 'text-[#f4edea]',
  Hard: 'text-[#ff8aa5]',
  'Very Hard': 'text-[#ff8aa5]',
  Insane: 'text-[#ff3764]',
};

export default function DifficultyBox({
  difficulty,
}: {
  difficulty: ProblemDifficulty | 'Medium';
}): JSX.Element {
  const level = difficultyLevel[difficulty] ?? 0;
  const label =
    difficulty === 'N/A' ? (
      <TextTooltip
        content={
          'This problem was added automatically; if you want to suggest a difficulty, feel free to make a pull request!'
        }
      >
        N/A
      </TextTooltip>
    ) : (
      difficulty
    );
  return (
    <span className="difficulty" data-level={level}>
      <span className="difficulty-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="difficulty-label">{label}</span>
    </span>
  );
}
