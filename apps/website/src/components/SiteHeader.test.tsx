import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { appLinks } from '../config';
import { hintSaysSignedIn } from '../session-hint';
import { SiteHeader } from './SiteHeader';

const links = appLinks('https://app.test');
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('the header, signed in on this browser or not', () => {
  it('signed out: Sign in and Start free, and Sign in at the foot of the phone menu', () => {
    const t = text(renderToStaticMarkup(<SiteHeader links={links} page="home" freeMinutes={15} />));
    expect(t).toContain('Sign in');
    expect(t).toContain('Start free');
    expect(t).not.toContain('Open SkillRx');
    expect(t).toContain('15 minutes free every day. No card.');
  });

  it('signed in: one "Open SkillRx" to the app in their place, no sign-in foot, the pages unchanged', () => {
    const html = renderToStaticMarkup(<SiteHeader links={links} page="plans" freeMinutes={15} signedIn />);
    const t = text(html);
    expect(t).toContain('Open SkillRx');
    expect(t).not.toMatch(/Sign in|Start free|minutes free every day/);
    expect(html).toContain('href="https://app.test/"');
    for (const page of ['Plan my exam', 'Inside a note', 'All notes', 'Daily updates', 'Cost', 'Get the app', 'Contact and support']) expect(t).toContain(page);
  });

  it('marks the page you are on', () => {
    expect(renderToStaticMarkup(<SiteHeader links={links} page="notes" freeMinutes={null} />)).toMatch(/aria-current="page"[^>]*>All notes</);
  });

  it('trusts only the hint\'s own value', () => {
    expect([hintSaysSignedIn('1'), hintSaysSignedIn(undefined), hintSaysSignedIn(''), hintSaysSignedIn('true')]).toEqual([true, false, false, false]);
  });
});
