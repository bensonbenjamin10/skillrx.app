import { siteColor, siteLayout, siteShadow } from '@skillrx/tokens';

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * The site's tokens as CSS variables on :root, so every stylesheet names a token (`var(--teal)`) and never a raw colour.
 * Breakpoints cannot be variables in a media query: the stylesheets write siteBreakpoint's numbers, and
 * `css.test.ts` fails if any other width appears.
 */
export function tokenCss(): string {
  const vars = [
    ...Object.entries(siteColor).map(([k, v]) => `--${kebab(k)}:${v}`),
    ...Object.entries(siteShadow).map(([k, v]) => `--shadow-${kebab(k)}:${v}`),
    `--content:${siteLayout.content}px`,
    `--gutter-phone:${siteLayout.gutterPhone}px`,
    `--gutter-portrait:${siteLayout.gutterPortrait}px`,
    `--gutter-tablet:${siteLayout.gutterTablet}px`,
  ];
  return `:root{${vars.join(';')}}`;
}
