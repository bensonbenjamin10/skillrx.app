import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import type { McpEndpoint, McpHttpRequest, McpHttpResponse, McpServerSpec } from '../../modules/ops';

/** Hop-by-hop and length headers are the HTTP server's business, not the rebuilt request's. */
const DROP = new Set(['host', 'connection', 'content-length', 'transfer-encoding', 'keep-alive']);

/**
 * The MCP protocol through the official SDK (ADR-0004): a stateless Streamable HTTP server per request, answering
 * in JSON (no server-initiated stream). The connector's spec decides every tool, resource and answer; this adapter
 * only speaks the protocol (initialize and version negotiation, JSON-RPC framing, batches, notifications).
 */
export class SdkMcpEndpoint implements McpEndpoint {
  async handle(req: McpHttpRequest, spec: McpServerSpec): Promise<McpHttpResponse> {
    const server = new Server(
      { name: spec.name, title: spec.title, version: spec.version },
      { capabilities: { tools: { listChanged: false }, resources: { listChanged: false } }, instructions: spec.instructions },
    );
    server.setRequestHandler(ListToolsRequestSchema, () => ({ tools: spec.tools() }) as never);
    server.setRequestHandler(CallToolRequestSchema, async (r) => (await spec.callTool(r.params.name, r.params.arguments ?? {})) as never);
    server.setRequestHandler(ListResourcesRequestSchema, () => ({ resources: spec.resources() }));
    server.setRequestHandler(ListResourceTemplatesRequestSchema, () => ({ resourceTemplates: [] }));
    server.setRequestHandler(ReadResourceRequestSchema, (r) => {
      const contents = spec.readResource(r.params.uri);
      if (!contents) throw new McpError(ErrorCode.InvalidParams, `Resource not found: ${r.params.uri}`);
      return { contents: [contents] };
    });
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    try {
      await server.connect(transport);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (!DROP.has(k.toLowerCase())) headers.set(k, v);
      const request = new Request(req.url, { method: req.method, headers, body: req.body === undefined ? undefined : JSON.stringify(req.body) });
      const res = await transport.handleRequest(request, { parsedBody: req.body });
      const out: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        out[k] = v;
      });
      return { status: res.status, headers: out, body: await res.text() };
    } finally {
      await server.close().catch(() => undefined);
    }
  }
}
