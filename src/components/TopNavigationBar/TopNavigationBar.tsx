import * as React from 'react';
import { HeroNavbar } from '../Index/AetherFlowHero';

type TopNavigationBarProps = {
  /** Kept for existing callers; the logo always links to the landing page. */
  linkLogoToIndex?: boolean;
  /** Hide the Discord promo strip above the nav. */
  hidePromoBar?: boolean;
  /** When false, signed-in users who click the logo stay on the landing page. */
  redirectToDashboard?: boolean;
};

export default function TopNavigationBar({
  hidePromoBar,
  redirectToDashboard,
}: TopNavigationBarProps): JSX.Element {
  return (
    <HeroNavbar
      hidePromoBar={hidePromoBar}
      redirectToDashboard={redirectToDashboard}
    />
  );
}
