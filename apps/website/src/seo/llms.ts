import { RX_ASKS_PER_DAY } from '@skillrx/contracts';

/**
 * /llms.txt (the llmstxt.org convention): a short Markdown page that tells AI assistants what SkillRx is and where its
 * pages are. Every sentence is one the site already says, or a number the server gives (claims register: only what is
 * live). Written "Rx", never "Rex" (Benson, 13 Dec 2026).
 */
export interface LlmsFacts {
  siteUrl: string;
  appUrl: string;
  /** The free reading per day, from GET /v1/public/plans; null when the API cannot be read. */
  freeMinutes: number | null;
  /** The server's line on what is live, e.g. "5 Medicine notes are live now."; null when unknown. */
  liveLine: string | null;
}

/** Up to the first full stop that ends a sentence (a space or the end follows it), so "2.5" stays whole. */
export const firstSentence = (s: string) => s.match(/^.*?\.(?=\s|$)/)?.[0] ?? s;

export function llmsText({ siteUrl, appUrl, freeMinutes, liveLine }: LlmsFacts): string {
  const free = freeMinutes ? `${freeMinutes} minutes of reading a day` : 'some reading every day';
  const app = appUrl.replace(/\/$/, '');
  return [
    '# SkillRx',
    '',
    '> SkillRx is a learning companion for doctors: residents and PG aspirants. It lays the standard textbook of your specialty across the days you have left to your exam, one short note a night. Rx, its reading assistant, reads it with you and answers only from your notes.',
    '',
    '- Paced to your date: your path re-plans when you fall behind or move your exam.',
    '- Only from your book: notes come from the standard textbook of your specialty, and Rx stays inside them.',
    '- Signed off by a doctor: no note reaches you before a doctor has reviewed it.',
    `- Free: ${free}, your path and recall, and ${RX_ASKS_PER_DAY} answers from Rx. A plan removes the daily reading limit.`,
    '- It runs in the browser on phone, tablet and computer. Nothing to download.',
    ...(liveLine ? [`- ${liveLine}`] : []),
    '',
    '## Pages',
    '',
    `- [Home](${siteUrl}/): what SkillRx does, an example plan, and Rx answering on a real note`,
    `- [Plans](${siteUrl}/plans): free reading and the paid plans`,
    `- [Get the app](${siteUrl}/get-the-app): open SkillRx on any device`,
    `- [Contact and support](${siteUrl}/contact): support email and the Grievance Officer`,
    '',
    '## Optional',
    '',
    `- [Start free](${app}/sign-in): sign in with a WhatsApp code`,
    '',
  ].join('\n');
}
