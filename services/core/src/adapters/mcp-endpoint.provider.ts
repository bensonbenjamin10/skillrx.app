import type { Provider } from '@nestjs/common';
import { MCP_ENDPOINT } from '../modules/ops';
import { SdkMcpEndpoint } from './mcp/sdk-endpoint.adapter';

/** The admin connector's protocol adapter (ADR-0004): the official MCP SDK, which may appear only under adapters/mcp. */
export const mcpEndpointProvider: Provider = { provide: MCP_ENDPOINT, useClass: SdkMcpEndpoint };
