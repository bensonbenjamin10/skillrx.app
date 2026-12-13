import { Module } from '@nestjs/common';
import { ENV, type Env } from '../../config/env';
import { HealthController } from './http/health.controller';
import { McpConsentController } from './http/mcp-consent.controller';
import { McpOAuthController } from './http/mcp-oauth.controller';
import { McpController } from './http/mcp.controller';
import { DATABASE_PROBE } from './repository/database-probe';
import { DrizzleDatabaseProbe } from './repository/database-probe.repository';
import { DrizzleMcpChangeStore } from './repository/mcp-changes.repository';
import { DrizzleMcpOAuthStore } from './repository/mcp-oauth.repository';
import { MCP_CHANGE_STORE, MCP_OAUTH_STORE } from './repository/mcp-store';
import { HealthService } from './service/health.service';
import { MCP_CONFIG, mcpConfigFrom } from './service/mcp-config';
import { ChangeExecutor } from './service/mcp-confirmations';
import { MCP_CLOCK, McpOAuthService } from './service/mcp-oauth.service';
import { McpToolbox } from './service/mcp-toolbox.service';
import { OpsEraser } from './repository/eraser.repository';

/**
 * Ops: health, and the admin connector for Claude and ChatGPT (ADR-0004). The connector owns only its `ops.mcp_*`
 * tables and reaches every other context through that context's /v1 routes, called in process. The MCP protocol
 * adapter (MCP_ENDPOINT) is provided by the composition root.
 */
@Module({
  controllers: [HealthController, McpController, McpOAuthController, McpConsentController],
  providers: [
    HealthService,
    { provide: DATABASE_PROBE, useClass: DrizzleDatabaseProbe },
    { provide: MCP_CONFIG, inject: [ENV], useFactory: (env: Env) => mcpConfigFrom(env) },
    { provide: MCP_CLOCK, useValue: () => new Date() },
    { provide: MCP_OAUTH_STORE, useClass: DrizzleMcpOAuthStore },
    { provide: MCP_CHANGE_STORE, useClass: DrizzleMcpChangeStore },
    McpOAuthService,
    ChangeExecutor,
    McpToolbox,
    OpsEraser,
  ],
  exports: [OpsEraser],
})
export class OpsModule {}
