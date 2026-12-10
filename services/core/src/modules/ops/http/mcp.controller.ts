import { Controller, Delete, Get, Inject, Post, Req, Res } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { currentTraceId } from '../../../platform/trace';
import { RolesService, TokenService } from '../../identity';
import { MCP_CONFIG, type McpConfig } from '../service/mcp-config';
import { MCP_ENDPOINT, type McpEndpoint } from '../service/mcp-endpoint';
import { McpOAuthService } from '../service/mcp-oauth.service';
import { McpToolbox } from '../service/mcp-toolbox.service';
import { InjectApiCaller } from './inject-api-caller';
import { ensureOn, publicOrigin, slowDown, WindowLimiter } from './mcp-http';

/**
 * `POST /mcp`: the Streamable HTTP endpoint Claude and ChatGPT talk to (ADR-0004). The bearer is the connection's
 * opaque token, never a SkillRx JWT, and the admin's role is RE-READ on every request (AdminGuard semantics): taking a
 * phone off ADMIN_PHONES stops the connection on its next call and revokes all of that doctor's connections. Each request then mints a short access token for the
 * admin and the tools call the /v1 admin routes in process with it.
 */
@Controller('mcp')
export class McpController {
  private readonly limiter = new WindowLimiter(120);

  constructor(
    @Inject(HttpAdapterHost) private readonly adapter: HttpAdapterHost,
    @Inject(MCP_CONFIG) private readonly config: McpConfig,
    @Inject(McpOAuthService) private readonly oauth: McpOAuthService,
    @Inject(McpToolbox) private readonly toolbox: McpToolbox,
    @Inject(RolesService) private readonly roles: RolesService,
    @Inject(TokenService) private readonly tokens: TokenService,
    @Inject(MCP_ENDPOINT) private readonly endpoint: McpEndpoint,
  ) {}

  private get fastify(): FastifyInstance {
    return this.adapter.httpAdapter.getInstance<FastifyInstance>();
  }

  private unauthorized(req: FastifyRequest, reply: FastifyReply, invalid: boolean) {
    const origin = publicOrigin(this.config, req);
    const params = [`resource_metadata="${origin}/.well-known/oauth-protected-resource/mcp"`, ...(invalid ? ['error="invalid_token"'] : [])];
    return reply
      .status(401)
      .header('www-authenticate', `Bearer ${params.join(', ')}`)
      .send({ error: invalid ? 'invalid_token' : 'unauthorized', error_description: 'Connect SkillRx admin to sign in.' });
  }

  @Post()
  async handle(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    ensureOn(this.config);
    const header = req.headers.authorization ?? '';
    const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!bearer) return this.unauthorized(req, reply, false);
    const grant = await this.oauth.authenticate(bearer);
    if (!grant) return this.unauthorized(req, reply, true);
    if ((await this.roles.roleOf(grant.doctorId)) !== 'admin') {
      // No longer an admin: end every connection they hold, so a restored role needs a fresh consent.
      await this.oauth.revokeDoctor(grant.doctorId);
      return this.unauthorized(req, reply, true);
    }
    const wait = this.limiter.hit(grant.grantId);
    if (wait) return slowDown(reply, wait);

    const traceId = currentTraceId();
    const access = this.tokens.signAccess(grant.doctorId, new Date()).token;
    const spec = this.toolbox.spec({
      doctorId: grant.doctorId,
      grantId: grant.grantId,
      clientName: grant.clientName,
      api: new InjectApiCaller(this.fastify, access, traceId),
      traceId,
    });
    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string' && k !== 'authorization') headers[k] = v;
    const res = await this.endpoint.handle({ method: 'POST', url: `${publicOrigin(this.config, req)}/mcp`, headers, body: req.body }, spec);
    return reply.status(res.status).headers(res.headers).send(res.body);
  }

  /** No server-initiated stream and no session to end: GET and DELETE are 405, as the transport allows. */
  @Get()
  stream(@Res() reply: FastifyReply) {
    ensureOn(this.config);
    return reply.status(405).header('allow', 'POST').send({ error: 'method_not_allowed' });
  }

  @Delete()
  end(@Res() reply: FastifyReply) {
    return this.stream(reply);
  }
}
