import { Body, Controller, Get, HttpCode, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import type { FastifyRequest } from 'fastify';
import { parseBody, parseParams } from '../../../platform/contract';
import { AppError } from '../../../platform/errors';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { MCP_CONFIG, type McpConfig } from '../service/mcp-config';
import { McpOAuthService, OAuthError } from '../service/mcp-oauth.service';
import { ensureOn } from './mcp-http';

const r = routes.ops;

/**
 * The consent page's half of connecting an AI app (ADR-0004): the learner web app's /connect-ai reads the pending
 * request and records the admin's answer; it also lists and disconnects their connections. AdminGuard re-reads the
 * role on each call, so only a current admin can allow a connection.
 */
@Controller()
@UseGuards(AdminGuard)
export class McpConsentController {
  constructor(
    @Inject(MCP_CONFIG) private readonly config: McpConfig,
    @Inject(McpOAuthService) private readonly oauth: McpOAuthService,
  ) {}

  private async run<T>(fn: () => Promise<T>): Promise<T> {
    ensureOn(this.config);
    try {
      return await fn();
    } catch (e) {
      if (e instanceof OAuthError) throw new AppError(e.status === 404 ? 'NOT_FOUND' : e.status === 409 ? 'CONFLICT' : 'VALIDATION_FAILED', e.description);
      throw e;
    }
  }

  @Get(r.mcpRequest.path)
  async request(@Param() params: unknown, @Req() req: FastifyRequest) {
    const p = parseParams(r.mcpRequest.params, params);
    return r.mcpRequest.response.parse(await this.run(() => this.oauth.view(p.id, { userAgent: req.headers['user-agent'], ip: req.ip })));
  }

  @Post(r.mcpAuthorize.path)
  @HttpCode(200)
  async authorize(@CurrentDoctor() doctorId: string, @Body() body: unknown) {
    const b = parseBody(r.mcpAuthorize.body, body);
    return r.mcpAuthorize.response.parse(await this.run(() => this.oauth.decide({ id: b.requestId, doctorId, decision: b.decision })));
  }

  @Get(r.mcpConnections.path)
  async connections(@CurrentDoctor() doctorId: string) {
    return r.mcpConnections.response.parse(await this.run(() => this.oauth.connections(doctorId)));
  }

  @Post(r.mcpDisconnect.path)
  @HttpCode(200)
  async disconnect(@CurrentDoctor() doctorId: string, @Param() params: unknown) {
    const p = parseParams(r.mcpDisconnect.params, params);
    await this.run(() => this.oauth.disconnect(p.id, doctorId));
    return r.mcpDisconnect.response.parse({ ok: true });
  }
}
