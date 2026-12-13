import type { Metadata } from 'next';

/**
 * One page's metadata, whole. Next merges metadata one top-level key at a time, so a page that set only `openGraph`
 * would still send the layout's Twitter card, and a page that set no canonical would inherit the home page's. Every
 * page therefore sets all of these, here, and the root layout sets none of them (review of PR 97, M1 and M2).
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { siteName: 'SkillRx', type: 'website', locale: 'en_IN', title, description, url: path },
    twitter: { card: 'summary', title, description },
  };
}

export const HOME_META = {
  title: 'SkillRx: your residency reading, laid out to your exam date',
  description:
    'SkillRx lays the standard textbook of your specialty across the days you have left, one short note a night. Rx reads it with you.',
  path: '/',
} as const;
