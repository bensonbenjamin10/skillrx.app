import type { Env } from '../../../config/env';
import { argsKeyFrom } from './mcp-crypto';

/** The connector's settings, read once from the env at boot (ADR-0004). */
export interface McpConfig {
  enabled: boolean;
  writesEnabled: boolean;
  /** PUBLIC_API_URL's origin: the OAuth issuer. Null locally, where the request's own origin is used. */
  publicApiUrl: string | null;
  /** Where the consent page lives: the learner web app's origin. */
  learnerWebUrl: string;
  /** Only on a local API (APP_ENV=local) are http://localhost callbacks allowed, so MCP Inspector can connect. Never on staging. */
  allowLocalRedirects: boolean;
  appEnv: Env['APP_ENV'];
  /** The key of the call log's argument hashes (mcp-crypto.ts). */
  argsKey: string;
}

export const MCP_CONFIG = Symbol('MCP_CONFIG');

const origin = (url: string | undefined): string | null => (url ? new URL(url).origin : null);

export const mcpConfigFrom = (env: Env): McpConfig => ({
  enabled: env.ADMIN_MCP_ENABLED,
  writesEnabled: env.ADMIN_MCP_WRITES_ENABLED,
  publicApiUrl: origin(env.PUBLIC_API_URL),
  learnerWebUrl: origin(env.LEARNER_WEB_URL) ?? 'http://localhost:8081',
  allowLocalRedirects: env.APP_ENV === 'local',
  appEnv: env.APP_ENV,
  argsKey: argsKeyFrom(env.JWT_SECRET),
});
