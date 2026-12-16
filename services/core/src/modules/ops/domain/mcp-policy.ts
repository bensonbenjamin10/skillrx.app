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
  const read = 'See books, topics, drafts, live notes, the audit trail, requests to delete an account, an account’s plan, onboarding options and the API’s health';
  if (!writesEnabled) return [read, 'Nothing it can change: changes through AI apps are switched off'];
  return [
    read,
    'Prepare changes to books, chapters, topic drafts and the picture library, which you confirm before anything is saved',
    'Prepare a sign-off (publish) or a withdrawal, which only you can confirm, on the card in the chat: the AI cannot confirm them for you',
    'Prepare the deletion of a doctor’s account when that doctor asked the team for it, which only you can confirm, on the card in the chat',
    'Prepare giving an account a plan without payment, for testing, or ending one given, which only you can confirm, on the card in the chat (off in production unless the server sets ADMIN_GRANTS_ENABLED)',
    'Try Rx as you would in the app: each test question it asks Rx uses one of your own answers for the day',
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

/** Exact callback URLs only, compared on the raw string. On a local API (APP_ENV=local), http://localhost too (MCP Inspector). */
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

/** A consent request lasts 2 minutes: long enough to sign in and read the card, too short to be phished at leisure. */
export const AUTHORIZATION_TTL_MS = 5 * 60_000; // room for a WhatsApp sign-in; short enough that a forwarded link goes stale
/** Unanswered requests one client may hold at once; more is refused (a registered client cannot fill the table). */
export const MAX_PENDING_PER_CLIENT = 5;
export const CODE_TTL_MS = 5 * 60_000;
export const MCP_ACCESS_TTL_SECONDS = 3_600;
export const REFRESH_TTL_MS = 30 * 24 * 3_600_000;
export const CONFIRMATION_TTL_MS = 10 * 60_000;

/**
 * Housekeeping (run opportunistically, at most every SWEEP_EVERY_MS per process): requests and confirmations a day past
 * their life, clients that never got a grant a day after registering, retired refresh hashes past a refresh token's life.
 */
export const SWEEP_EVERY_MS = 10 * 60_000;
export const SWEEP_GRACE_MS = 24 * 3_600_000;

/** How the consent card names the browser that started a request: "Chrome on macOS". Never the raw header. */
export function userAgentSummary(ua: string | undefined): string {
  if (!ua) return 'an unknown browser';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\/|CriOS\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : /curl|python|node|axios|Go-http|okhttp|java/i.test(ua)
              ? 'a script'
              : 'a browser';
  const os = /iPhone|iPad|iOS/.test(ua)
    ? 'iOS'
    : /Android/.test(ua)
      ? 'Android'
      : /Mac OS X|Macintosh/.test(ua)
        ? 'macOS'
        : /Windows/.test(ua)
          ? 'Windows'
          : /CrOS/.test(ua)
            ? 'ChromeOS'
            : /Linux/.test(ua)
              ? 'Linux'
              : null;
  return os ? `${browser} on ${os}` : browser;
}

/** An IP as the consent card shows it: enough to compare, not enough to locate ("203.0.113.x", "2001:db8:85a3::/48"). */
export function maskIp(ip: string | undefined): string {
  if (!ip) return 'unknown';
  const v4 = /^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(ip);
  if (v4) return `${v4[1]}.${v4[2]}.${v4[3]}.x`;
  if (ip.includes(':')) return `${ip.split(':').slice(0, 3).join(':')}::/48`;
  return 'unknown';
}
