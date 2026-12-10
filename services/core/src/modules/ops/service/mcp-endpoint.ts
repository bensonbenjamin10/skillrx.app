/**
 * The port the MCP protocol adapter implements (ADR-0004). The connector decides WHAT is served (tools, the card
 * resource, the answers); the adapter, which holds the vendor SDK, speaks the protocol (JSON-RPC over Streamable
 * HTTP). One stateless server per request: each carries its own bearer, so nothing is kept between requests.
 */
export interface McpToolListing {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: Record<string, unknown>;
  _meta: Record<string, unknown>;
}

export interface McpCallResult {
  content: Array<{ type: 'text'; text: string }>;
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
  /** Seen by the card, never by the model (hosts keep `_meta` out of the model's context). */
  _meta?: Record<string, unknown>;
}

export interface McpResourceListing {
  uri: string;
  name: string;
  mimeType: string;
  description: string;
}

export interface McpResourceContents {
  uri: string;
  mimeType: string;
  text: string;
  _meta?: Record<string, unknown>;
}

export interface McpServerSpec {
  name: string;
  title: string;
  version: string;
  instructions: string;
  tools(): McpToolListing[];
  callTool(name: string, args: Record<string, unknown>): Promise<McpCallResult>;
  resources(): McpResourceListing[];
  readResource(uri: string): McpResourceContents | null;
}

export interface McpHttpRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: unknown;
}

export interface McpHttpResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
}

export interface McpEndpoint {
  handle(req: McpHttpRequest, spec: McpServerSpec): Promise<McpHttpResponse>;
}

export const MCP_ENDPOINT = Symbol('MCP_ENDPOINT');
