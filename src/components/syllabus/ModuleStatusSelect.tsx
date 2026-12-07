import * as React from 'react';
import {
  useSetProgressOnModule,
  useUserProgressOnModules,
} from '../../context/UserDataContext/properties/userProgress';
import { ModuleProgress, ModuleProgressOptions } from '../../models/module';

/*
  All six module states, settable from a list without opening the lesson.
  A native select under a small pill: keyboard and screen readers get the
  platform's own menu. The dot takes the state's colour (--status-* tokens).
*/
export default function ModuleStatusSelect({
  moduleID,
  title,
}: {
  moduleID: string;
  title: string;
}): JSX.Element {
  const progress: ModuleProgress =
    useUserProgressOnModules()[moduleID] || 'Not Started';
  const setProgress = useSetProgressOnModule();

  return (
    <label
      className="status-select"
      data-status={progress.toLowerCase().replace(' ', '-')}
    >
      <span className="status-select-dot" aria-hidden="true" />
      <span className="status-select-text" aria-hidden="true">
        {progress}
      </span>
      <select
        aria-label={`Progress on ${title}`}
        value={progress}
        onChange={e => setProgress(moduleID, e.target.value as ModuleProgress)}
      >
        {ModuleProgressOptions.map(option => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
