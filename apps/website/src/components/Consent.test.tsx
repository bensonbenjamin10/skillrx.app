import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { appLinks } from '../config';
import { Consent } from './Consent';
import { SiteFooter } from './SiteFooter';

const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const PRIVACY = 'https://app.test/privacy';

describe('cookie consent', () => {
  it('shows the banner in the first HTML to a visitor who has not chosen, with two equal buttons and no X', () => {
    const html = renderToStaticMarkup(<Consent choice={null} privacy={PRIVACY} />);
    const t = text(html);
    expect(t).toContain('Cookies on SkillRx');
    expect(t).toContain('If you allow it, Meta and Google set cookies');
    expect(t).toContain('For your data rights, write to support@medpgbasics.com; complaints go to our Grievance Officer, named in Privacy.');
    expect(html).toContain(`href="${PRIVACY}"`);
    const buttons = [...html.matchAll(/<button type="button" class="([^"]+)"[^>]*>(Needed only|Allow ad tracking)<\/button>/g)];
    expect(buttons.map((b) => b[2])).toEqual(['Needed only', 'Allow ad tracking']);
    expect(buttons[0]![1]).toBe(buttons[1]![1]);
    expect(html).not.toMatch(/aria-label="Close"[^>]*>[\s\S]*Cookies on SkillRx/);
  });

  it('shows no banner once a choice is made, and the panel starts with ad measurement off', () => {
    for (const choice of ['needed', 'ads'] as const) {
      const html = renderToStaticMarkup(<Consent choice={choice} privacy={PRIVACY} />);
      expect(text(html)).not.toContain('Cookies on SkillRx');
      expect(html).toContain('role="switch" aria-checked="false"');
      expect(text(html)).toContain('Always on');
    }
  });

  it('puts "Cookie choices" after Privacy in Legal only when ad measurement is on', () => {
    const links = appLinks('https://app.test');
    const on = text(renderToStaticMarkup(<SiteFooter links={links} year={2026} page="home" cookieChoices />));
    expect(on).toMatch(/Terms\s*Privacy\s*Cookie choices/);
    const off = text(renderToStaticMarkup(<SiteFooter links={links} year={2026} page="home" />));
    expect(off).not.toContain('Cookie choices');
  });
});
