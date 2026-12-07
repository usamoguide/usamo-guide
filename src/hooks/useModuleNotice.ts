import { useEffect, useRef, useState } from 'react';

type ModuleNotice = 'development' | 'sign-in';

const seenNotices = new Set<ModuleNotice>();

function claimNotice(notice: ModuleNotice): boolean {
  if (seenNotices.has(notice)) return false;
  seenNotices.add(notice);

  try {
    const key = `guide:module-notice:${notice}`;
    const storage = window.sessionStorage;
    if (storage.getItem(key) !== null) return false;
    storage.setItem(key, '1');
  } catch {
    return true;
  }

  return true;
}

export default function useModuleNotice(
  moduleId: string,
  canShowDevelopment: boolean,
  canShowSignIn: boolean
) {
  const shownOnModule = useRef<string | null>(null);
  const [notice, setNotice] = useState<{
    moduleId: string;
    kind: ModuleNotice;
  } | null>(null);

  useEffect(() => {
    if (shownOnModule.current === moduleId) {
      setNotice(current => {
        if (current?.kind === 'development' && !canShowDevelopment) return null;
        if (current?.kind === 'sign-in' && !canShowSignIn) return null;
        return current;
      });
      return;
    }

    let kind: ModuleNotice | null = null;
    if (canShowDevelopment && claimNotice('development')) {
      kind = 'development';
    } else if (canShowSignIn && claimNotice('sign-in')) {
      kind = 'sign-in';
    }

    shownOnModule.current = kind ? moduleId : null;
    setNotice(kind ? { moduleId, kind } : null);
  }, [moduleId, canShowDevelopment, canShowSignIn]);

  const kind = notice?.moduleId === moduleId ? notice.kind : null;

  return {
    showDevelopmentModal: kind === 'development' && canShowDevelopment,
    showSignInWarning: kind === 'sign-in' && canShowSignIn,
    dismissNotice: () => setNotice(null),
  };
}
