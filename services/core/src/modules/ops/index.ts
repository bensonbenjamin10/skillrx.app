// The ops context's public entry. Other contexts import only from here.
export { OpsModule } from './ops.module';
// The MCP protocol port, implemented by adapters/mcp (the only place the MCP SDK may appear) and wired in app.module.
export { MCP_ENDPOINT, type McpEndpoint, type McpHttpRequest, type McpHttpResponse, type McpServerSpec } from './service/mcp-endpoint';
