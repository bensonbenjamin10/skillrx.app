import type { McpApp, Role } from '@skillrx/contracts';

/**
 * The admin connector's rules (ADR-0004), as pure functions: who may connect which app, what a connection may do,
 * and how long each secret lives. Nothing here talks to a database or the network.
 */

/** How far a change reaches: `draft` nobody sees yet, `live` learners will see it, `irreversible` cannot be taken back. */
export type McpTier = 'read' | 'draft' | 'live' | 'irreversible';
export type ChangeTier = Exclude<McpTier, 'read'>;

/** A tool needs one capability; a role holds a fixed set. Admins hold all of them; doctors none. */
export type McpCapability = 'content.read' | 'content.write' | 'doctors.write' | 'ops.read';
const ADMIN: readonly McpCapability[] = ['content.read', 'content.write', 'doctors.write', 'ops.read'];
export const capabilitiesFor = (role: Role | null): readonly McpCapability[] => (role === 'admin' ? ADMIN : []);

/** What the consent page tells the admin the app will be able to do, in plain words. */
export function abilitiesFor(writesEnabled: boolean): string[] {
  const read = 'See books, topics, drafts, live notes, the audit trail, onboarding options and the API’s health';
  if (!writesEnabled) return [read, 'Nothing it can change: changes through AI apps are switched off'];
  return [
    read,
    'Prepare changes to books, chapters and topic drafts, which you confirm before anything is saved',
    'Prepare a sign-off (publish) or a withdrawal, which you confirm; a withdrawal needs a code only you can see',
  ];
}

/**
 * The exact callback addresses Claude and ChatGPT use. A host match is not enough: every custom GPT also has a
 * chatgpt.com callback, so only these strings and ChatGPT's per-connector pattern are accepted.
 */
export const REDIRECT_URIS: readonly string[] = [
  'https://claude.ai/api/mcp/auth_callback',
  'https://claude.com/api/mcp/auth_callback',
  'https://chatgpt.com/connector_platform_oauth_redirect',
];
export const CHATGPT_CONNECTOR_REDIRECT = /^https:\/\/chatgpt\.com\/connector\/oauth\/[A-Za-z0-9_-]{1,128}$/;

const isLocal = (u: URL): boolean => u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1');

/** Exact callback URLs only, compared on the raw string. Outside production, http://localhost too (MCP Inspector). */
export function redirectAllowed(uri: string, allowLocal: boolean): boolean {
  let url: URL;
  try {
    url = new URL(uri);
  } catch {
    return false;
  }
  if (url.username || url.password || url.hash) return false;
  if (isLocal(url)) return allowLocal;
  return REDIRECT_URIS.includes(uri) || CHATGPT_CONNECTOR_REDIRECT.test(uri);
}

/** Which app a callback belongs to, for the consent page and the connections list. */
export function appOf(uri: string): McpApp {
  if (uri.startsWith('https://claude.ai/') || uri.startsWith('https://claude.com/')) return 'claude';
  if (uri.startsWith('https://chatgpt.com/')) return 'chatgpt';
  return 'local';
}

export const AUTHORIZATION_TTL_MS = 10 * 60_000;
export const CODE_TTL_MS = 5 * 60_000;
export const MCP_ACCESS_TTL_SECONDS = 3_600;
export const REFRESH_TTL_MS = 30 * 24 * 3_600_000;
export const CONFIRMATION_TTL_MS = 10 * 60_000;
