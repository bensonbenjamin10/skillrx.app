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
  /** The live notes over all subjects, and those subjects; null when the API cannot be read. */
  live: { count: number; subjects: readonly string[] } | null;
}

export function llmsText({ siteUrl, appUrl, freeMinutes, live }: LlmsFacts): string {
  const free = freeMinutes ? `${freeMinutes} minutes of reading a day` : 'some reading every day';
  const app = appUrl.replace(/\/$/, '');
  return [
    '# SkillRx',
    '',
    '> SkillRx is a learning companion for doctors in India: MBBS students, PG aspirants, residents and practising doctors. It turns the textbook of a specialty into short notes, spreads them over the days left to the exam, and asks a question right where each point is made. Rx, its AI tutor, answers from those notes.',
    '',
    '- Paced to your date: your path re-plans when you fall behind or move your exam.',
    '- Notes first: each note says where Indian practice parts from the textbook, and Rx answers from the notes.',
    '- Signed off by a doctor: no note reaches you before a doctor has reviewed it.',
    `- Free: ${free}, your path and recall, and ${RX_ASKS_PER_DAY} answers from Rx. A plan removes the daily reading limit.`,
    '- It runs in the browser on phone, tablet and computer. Nothing to download.',
    ...(live ? [`- Live now: ${live.count} notes, in ${live.subjects.join(', ')}.`] : []),
    '- Daily updates: new guidelines, trials and approvals, each checked by a doctor against the original, with a link to it.',
    '',
    '## Pages',
    '',
    `- [Home](${siteUrl}/): what SkillRx does, a planner for your exam, and what a note holds`,
    `- [All notes](${siteUrl}/notes): the title of every live note, by subject, with its reading time`,
    `- [Daily updates](${siteUrl}/updates): recent changes in practice, each to read in full`,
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
