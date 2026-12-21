import * as React from 'react';
import { ProblemDifficulty } from '../models/problem';
import {
  estimateRating,
  ratingBand,
  ratingDescription,
} from '../utils/difficultyRating';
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
  Hard: 'text-[#f2c46d]',
  'Very Hard': 'text-[#ff8fb3]',
  Insane: 'text-[#ff8fb3]',
};

export default function DifficultyBox({
  difficulty,
  problem,
}: {
  difficulty: ProblemDifficulty | 'Medium';
  /** When given, the difficulty shows on the guide's 0.5–10 scale. */
  problem?: {
    source?: string | null;
    name?: string | null;
    uniqueId?: string | null;
  };
}): JSX.Element {
  const rating = problem ? estimateRating({ ...problem, difficulty }) : null;
  if (rating !== null) {
    const bars = Math.min(4, Math.max(1, Math.ceil(rating / 2.25)));
    return (
      <TextTooltip
        content={`About ${rating} on the 0.5–10 scale: ${ratingDescription(
          rating
        )}. Estimated from the contest and problem number.`}
      >
        <span
          className="difficulty"
          data-band={ratingBand(rating)}
          data-bars={bars}
          aria-label={`Difficulty about ${rating} out of 10`}
        >
          <span className="difficulty-bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="difficulty-label" aria-hidden="true">
            <span className="difficulty-approx">≈</span>
            {rating.toFixed(1)}
          </span>
        </span>
      </TextTooltip>
    );
  }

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
