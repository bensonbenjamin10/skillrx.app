import { TRACE_HEADER } from '@skillrx/contracts';
import type { FastifyInstance } from 'fastify';
import { type ApiCaller, type ApiRequest, type ApiResponse, pathAllowed } from '../service/mcp-api';

/**
 * The connector's tools call the same /v1 routes an app would, in process, as the connected admin (ADR-0004). The
 * bearer is an access token minted for this one MCP request and never leaves the process; the trace id is the MCP
 * request's, so the route's log lines and audit rows carry it.
 */
export class InjectApiCaller implements ApiCaller {
  constructor(
    private readonly fastify: FastifyInstance,
    private readonly bearer: string,
    private readonly traceId: string,
  ) {}

  async call(req: ApiRequest): Promise<ApiResponse> {
    if (!pathAllowed(req.path)) throw new Error(`MCP_PATH_REFUSED ${req.path}`);
    const hasBody = req.body !== undefined && req.method !== 'GET';
    const res = await this.fastify.inject({
      method: req.method,
      url: req.path,
      ...(req.query ? { query: Object.fromEntries(Object.entries(req.query).map(([k, v]) => [k, String(v)])) } : {}),
      headers: {
        authorization: `Bearer ${this.bearer}`,
        [TRACE_HEADER]: this.traceId,
        'user-agent': 'skillrx-admin-mcp',
        ...(hasBody ? { 'content-type': 'application/json' } : {}),
      },
      ...(hasBody ? { payload: JSON.stringify(req.body) } : {}),
    });
    let body: unknown = null;
    if (res.body.length > 0) {
      try {
        body = JSON.parse(res.body);
      } catch {
        body = res.body;
      }
    }
    return { status: res.statusCode, body };
  }
}
