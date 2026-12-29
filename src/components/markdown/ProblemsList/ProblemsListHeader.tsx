import * as React from 'react';
import TextTooltip from '../../Tooltip/TextTooltip';

type ProblemsListHeaderProps = {
  showTags: boolean;
  showDifficulty: boolean;
} & (
  | {
      isDivisionTable: true;
      showSolvePercentage: boolean;
      showPlatinumSolvePercentageMessage: boolean;
    }
  | {
      isDivisionTable: false;
    }
);

export default function ProblemsListHeader(
  props: ProblemsListHeaderProps
): JSX.Element {
  return (
    <tr className="list-table-head">
      <th
        colSpan={2} // first column is anchor
      >
        Status
      </th>

      <th>{props.isDivisionTable ? 'Contest' : 'Source'}</th>

      <th>Problem Name</th>

      {props.showDifficulty &&
        (props.isDivisionTable ? (
          props.showSolvePercentage && (
            <th>
              <TextTooltip
                content={
                  props.showPlatinumSolvePercentageMessage
                    ? 'Percentage of points scored by the top 10 USA pre-college participants.'
                    : 'Percentage of points scored by pre-college promoters. Can be interpreted as a combination of difficulty + how strong the test data is.'
                }
              >
                Percent
              </TextTooltip>
            </th>
          )
        ) : (
          <th>Difficulty</th>
        ))}

      <th>Tags</th>

      {props.isDivisionTable && <th>Module</th>}

      <th>{/*More*/}</th>
    </tr>
  );
}
