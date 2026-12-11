import { ApiCallError } from '@skillrx/api-client';
import type { McpApp } from '@skillrx/contracts';

/** The app's name as a doctor knows it. A local callback is a developer's tool (MCP Inspector). */
export const APP_NAME: Record<McpApp, string> = { claude: 'Claude', chatgpt: 'ChatGPT', local: 'A local test app' };

export type ConsentProblem = 'notAdmin' | 'expired' | 'offline' | 'other';

/** Branches on the typed code, never on the server's prose. */
export function problemOf(e: unknown): ConsentProblem {
  if (!(e instanceof ApiCallError)) return 'other';
  if (e.code === 'FORBIDDEN') return 'notAdmin';
  if (e.code === 'NOT_FOUND' || e.code === 'CONFLICT') return 'expired';
  if (e.code === 'NETWORK' || e.code === 'TIMEOUT') return 'offline';
  return 'other';
}

export const PROBLEM_WORDS: Record<ConsentProblem, { title: string; body: string }> = {
  notAdmin: {
    title: 'This account isn’t an admin',
    body: 'Only a SkillRx admin can connect an AI app. Sign out and sign in with the admin’s WhatsApp number.',
  },
  expired: {
    title: 'This request has ended',
    body: 'Requests last 5 minutes, and each is answered once. Start again from Claude or ChatGPT: open its connector settings and connect SkillRx admin.',
  },
  offline: { title: 'Can’t reach SkillRx', body: 'Check your connection and try again. Nothing was shared.' },
  other: { title: 'Something went wrong', body: 'Try again in a moment. Nothing was shared.' },
};
