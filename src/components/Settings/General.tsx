import * as React from 'react';
import {
  useHideDifficultySetting,
  useHideModulesSetting,
  useSetHideDifficultySetting,
  useSetHideModulesSetting,
  useSetShowIgnoredSetting,
  useSetShowTagsSetting,
  useShowIgnoredSetting,
  useShowTagsSetting,
} from '../../context/UserDataContext/properties/simpleProperties';
import Switch from '../elements/Switch';

export default function General(): JSX.Element {
  // todo: I think we should actually just use one massive useUserSettings() hook lol
  const showIgnored = useShowIgnoredSetting();
  const setShowIgnored = useSetShowIgnoredSetting();
  const showTags = useShowTagsSetting();
  const setShowTags = useSetShowTagsSetting();
  const hideDifficulty = useHideDifficultySetting();
  const setHideDifficulty = useSetHideDifficultySetting();
  const hideModules = useHideModulesSetting();
  const setHideModules = useSetHideModulesSetting();
  const [isLongPolling, setIsLongPolling] = React.useState<boolean>(false);
  /**
   * For people behind proxies or with terrible internet - behold the power of long polling!
   */
  React.useEffect(() => {
    if (localStorage.getItem('USAMO_GUIDE_LONG_POLLING') === 'true') {
      setIsLongPolling(true);
    } else {
      setIsLongPolling(false);
    }
  }, []);

  React.useEffect(() => {
    if (isLongPolling) {
      localStorage.setItem('USAMO_GUIDE_LONG_POLLING', 'true');
      // console.log('Initializing long polling');
    } else {
      localStorage.setItem('USAMO_GUIDE_LONG_POLLING', 'false');
      // console.log('Disabling long polling');
    }
  }, [isLongPolling]);
  return (
    <div>
      <div className="space-y-1">
        <h2 className="text-lg leading-6 font-medium text-[#F4EDEA]">
          Options
        </h2>
      </div>
      <div>
        <ul className="divide-y divide-[rgba(244,237,234,0.12)]">
          <li className="flex items-center justify-between py-4">
            <div className="flex flex-col">
              <p
                className="text-sm font-medium text-[rgba(244,237,234,0.72)]"
                id="privacy-option-1-label"
              >
                Problem Lists and Search: Show Tags
              </p>
            </div>
            <Switch checked={showTags} onChange={b => setShowTags(b)} />
          </li>
          <li className="flex items-center justify-between py-4">
            <div className="flex flex-col">
              <p
                className="text-sm font-medium text-[rgba(244,237,234,0.72)]"
                id="privacy-option-1-label"
              >
                Problem Lists and Search: Hide Difficulty
              </p>
            </div>
            <Switch
              checked={hideDifficulty}
              onChange={b => setHideDifficulty(b)}
            />
          </li>
          <li className="flex items-center justify-between py-4">
            <div className="flex flex-col">
              <p
                className="text-sm font-medium text-[rgba(244,237,234,0.72)]"
                id="privacy-option-1-label"
              >
                Problem Search: Hide Modules
              </p>
            </div>
            <Switch checked={hideModules} onChange={b => setHideModules(b)} />
          </li>
          <li className="flex items-center justify-between py-4">
            <div className="flex flex-col">
              <p
                className="text-sm font-medium text-[rgba(244,237,234,0.72)]"
                id="privacy-option-2-label"
              >
                Dashboard: Show Ignored Problems & Modules
              </p>
            </div>
            <Switch checked={showIgnored} onChange={b => setShowIgnored(b)} />
          </li>
          <li className="flex items-center justify-between py-4">
            <div className="flex flex-col">
              <p
                className="text-sm font-medium text-[rgba(244,237,234,0.72)]"
                id="privacy-option-2-label"
              >
                Use Long Polling (Close and reopen tab after toggling) -{' '}
                <span className="font-bold">
                  Enable this option ONLY if you encounter issues connecting to
                  Supabase (nothing loads).
                </span>
              </p>
            </div>
            <Switch
              checked={isLongPolling}
              onChange={b => setIsLongPolling(b)}
            />
          </li>
        </ul>
      </div>
    </div>
  );
}
