import type { ReactNode } from 'react';
import { sitePaths, type AppLinks } from '../config';
import { ConsentFromRequest } from './ConsentFromRequest';
import { SiteFooter } from './SiteFooter';
import { SiteHeader, type SitePage } from './SiteHeader';

/**
 * Every page's frame: the skip link, the cookie banner and panel (only with ad measurement on), the header, the page's
 * own main and the footer.
 */
export function SiteShell(props: {
  links: AppLinks;
  page: SitePage;
  freeMinutes: number | null;
  year: number;
  adMeasurement?: boolean;
  /** The API's hint says this browser is signed in to the app (src/session-hint.ts). */
  signedIn?: boolean;
  children: ReactNode;
}) {
  const { links, page, freeMinutes, year, adMeasurement = false, signedIn = false, children } = props;
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      {adMeasurement && <ConsentFromRequest privacy={sitePaths.privacy} />}
      <SiteHeader links={links} page={page} freeMinutes={freeMinutes} signedIn={signedIn} />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter links={links} year={year} page={page} cookieChoices={adMeasurement} />
    </>
  );
}
