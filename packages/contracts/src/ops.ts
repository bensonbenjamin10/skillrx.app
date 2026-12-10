import { z } from 'zod';
import { route } from './route';

/** Health: the API is up, and whether it can reach its database. Used by Railway and by the clients' status line. */
export const HealthResponse = z.object({
  status: z.enum(['ok', 'degraded']),
  database: z.enum(['up', 'down']),
  version: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponse>;

// ---- The admin connector (ADR-0004): connecting Claude or ChatGPT to an admin's account ----

/** Which AI app is asking, decided by the server from its exact callback address. */
export const McpApp = z.enum(['claude', 'chatgpt', 'local']);
export type McpApp = z.infer<typeof McpApp>;

export const McpRequestParams = z.object({ id: z.uuid() }).strict();
export const McpConnectionParams = z.object({ id: z.uuid() }).strict();

/** A pending connection request, as the consent page shows it. Only an admin can read one. */
export const McpAuthorizationView = z.object({
  requestId: z.uuid(),
  app: McpApp,
  /**
   * The name the app registered with. Anyone can register any name, so the page shows it as "it calls itself …
   * (unverified)"; the app named in the title comes from the callback address, which the server checks.
   */
  clientName: z.string(),
  /** The full callback address the answer goes to, shown so the person can see where it goes. */
  redirectUri: z.string(),
  /** What the connection will be able to do, in plain words. */
  abilities: z.array(z.string()),
  /** False while ADMIN_MCP_WRITES_ENABLED is off: the app can read only. */
  writesEnabled: z.boolean(),
  /** Requests last 2 minutes from when the AI app opened the browser. */
  expiresAt: z.iso.datetime(),
  startedAt: z.iso.datetime(),
  /** By the server's clock, so the page does not depend on the device's. */
  startedSecondsAgo: z.number().int().nonnegative(),
  /** The browser that started the request: "Chrome on macOS", a masked IP, and whether that is the browser reading this. */
  startedFrom: z.object({ browser: z.string(), ip: z.string(), sameAsThisBrowser: z.boolean() }),
});
export type McpAuthorizationView = z.infer<typeof McpAuthorizationView>;

export const McpAuthorizeBody = z.object({ requestId: z.uuid(), decision: z.enum(['allow', 'deny']) }).strict();
export type McpAuthorizeBody = z.infer<typeof McpAuthorizeBody>;
/** Where the browser goes next: the AI app's callback, with a one-time code (allow) or `error=access_denied` (deny). */
export const McpAuthorizeResponse = z.object({ redirectTo: z.url() });

export const McpConnection = z.object({
  id: z.uuid(),
  app: McpApp,
  clientName: z.string(),
  createdAt: z.iso.datetime(),
  lastUsedAt: z.iso.datetime().nullable(),
});
export const McpConnectionList = z.object({ connections: z.array(McpConnection) });
export type McpConnectionList = z.infer<typeof McpConnectionList>;
export const McpDisconnectResponse = z.object({ ok: z.literal(true) });

const mcp = '/v1/ops/mcp' as const;

export const opsRoutes = {
  health: route({ method: 'GET', path: '/v1/health', response: HealthResponse }),
  mcpRequest: route({ method: 'GET', path: `${mcp}/requests/:id`, params: McpRequestParams, response: McpAuthorizationView, admin: true }),
  mcpAuthorize: route({ method: 'POST', path: `${mcp}/authorize`, body: McpAuthorizeBody, response: McpAuthorizeResponse, admin: true }),
  mcpConnections: route({ method: 'GET', path: `${mcp}/connections`, response: McpConnectionList, admin: true }),
  mcpDisconnect: route({
    method: 'POST',
    path: `${mcp}/connections/:id/disconnect`,
    params: McpConnectionParams,
    response: McpDisconnectResponse,
    admin: true,
  }),
} as const;
