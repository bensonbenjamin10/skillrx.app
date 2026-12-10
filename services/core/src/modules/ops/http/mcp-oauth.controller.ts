import { Controller, Get, Inject, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { MCP_CONFIG, type McpConfig } from '../service/mcp-config';
import { AuthorizeQuery, RegisterRequest, TokenRequest } from '../service/mcp-oauth.schemas';
import { McpOAuthService, OAuthError } from '../service/mcp-oauth.service';
import { ensureOn, formOrJson, publicOrigin, slowDown, WindowLimiter } from './mcp-http';

/**
 * The connector's OAuth endpoints and discovery documents (ADR-0004). Unguarded by design (an AI app calls them before
 * anyone is signed in), so each is limited per client IP and refuses whatever the wire shapes do not name. The admin's
 * own answer is given on the learner web app's /connect-ai page, behind the usual WhatsApp sign-in.
 */
@Controller()
export class McpOAuthController {
  private readonly limiter = new WindowLimiter(30);

  constructor(
    @Inject(MCP_CONFIG) private readonly config: McpConfig,
    @Inject(McpOAuthService) private readonly oauth: McpOAuthService,
  ) {}

  @Get('.well-known/oauth-protected-resource')
  resource(@Req() req: FastifyRequest) {
    ensureOn(this.config);
    const origin = publicOrigin(this.config, req);
    return {
      resource: `${origin}/mcp`,
      authorization_servers: [origin],
      bearer_methods_supported: ['header'],
      resource_name: 'SkillRx admin',
      resource_documentation: `${this.config.learnerWebUrl}/connect-ai`,
    };
  }

  @Get('.well-known/oauth-protected-resource/mcp')
  resourceForPath(@Req() req: FastifyRequest) {
    return this.resource(req);
  }

  @Get('.well-known/oauth-authorization-server')
  server(@Req() req: FastifyRequest) {
    ensureOn(this.config);
    const origin = publicOrigin(this.config, req);
    return {
      issuer: origin,
      authorization_endpoint: `${origin}/oauth/authorize`,
      token_endpoint: `${origin}/oauth/token`,
      registration_endpoint: `${origin}/oauth/register`,
      revocation_endpoint: `${origin}/oauth/revoke`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
      scopes_supported: ['admin'],
      authorization_response_iss_parameter_supported: Boolean(this.config.publicApiUrl),
    };
  }

  private fail(reply: FastifyReply, e: unknown) {
    const send = (status: number, error: string, description: string) =>
      reply.status(status).header('cache-control', 'no-store').send({ error, error_description: description });
    if (e instanceof OAuthError) return send(e.status, e.error, e.description);
    if (e instanceof ZodError) return send(400, 'invalid_request', e.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
    throw e;
  }

  private throttled(req: FastifyRequest, reply: FastifyReply, bucket: string): boolean {
    const wait = this.limiter.hit(`${bucket}:${req.ip}`);
    if (wait) void slowDown(reply, wait);
    return wait > 0;
  }

  @Post('oauth/register')
  async register(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    ensureOn(this.config);
    if (this.throttled(req, reply, 'register')) return;
    try {
      const client = await this.oauth.register(RegisterRequest.parse(formOrJson(req.body)));
      return reply.status(201).header('cache-control', 'no-store').send(client);
    } catch (e) {
      return this.fail(reply, e);
    }
  }

  /** Sends the browser to /connect-ai. A malformed request is shown, never redirected: its callback is not yet trusted. */
  @Get('oauth/authorize')
  async authorize(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    ensureOn(this.config);
    if (this.throttled(req, reply, 'authorize')) return;
    try {
      const target = await this.oauth.startAuthorization(AuthorizeQuery.parse(req.query ?? {}), { userAgent: req.headers['user-agent'], ip: req.ip });
      return reply.status(302).header('location', target).send();
    } catch (e) {
      return this.fail(reply, e);
    }
  }

  @Post('oauth/token')
  async token(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    ensureOn(this.config);
    if (this.throttled(req, reply, 'token')) return;
    try {
      const tokens = await this.oauth.token(TokenRequest.parse(formOrJson(req.body)));
      return reply.status(200).header('cache-control', 'no-store').header('pragma', 'no-cache').send(tokens);
    } catch (e) {
      return this.fail(reply, e);
    }
  }

  /** RFC 7009: always 200, whether or not the token existed, so it reveals nothing. */
  @Post('oauth/revoke')
  async revoke(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    ensureOn(this.config);
    if (this.throttled(req, reply, 'revoke')) return;
    const token = formOrJson(req.body).token;
    if (typeof token === 'string' && token.length >= 20 && token.length <= 200) await this.oauth.revokeToken(token);
    return reply.status(200).send({});
  }
}
