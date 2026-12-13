import type { ReactNode } from 'react';
import type { AppLinks } from '../config';
import { SiteFooter } from './SiteFooter';
import { SiteHeader, type SitePage } from './SiteHeader';

/** Every page's frame: the skip link, the header, the page's own main and the footer. */
export function SiteShell(props: { links: AppLinks; page: SitePage; freeMinutes: number | null; year: number; children: ReactNode }) {
  const { links, page, freeMinutes, year, children } = props;
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <SiteHeader links={links} page={page} freeMinutes={freeMinutes} />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter links={links} year={year} home={page === 'home'} />
    </>
  );
}
