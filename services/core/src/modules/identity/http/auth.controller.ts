import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import { routes, type Session, type SignOutResponse, type StartSignInResponse, type Terms } from '@skillrx/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ENV, type Env } from '../../../config/env';
import { DEVICE_SIGN_OUT, type DeviceSignOut } from '../../../platform/devices';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { parseBody } from '../../../platform/contract';
import { SignInService } from '../service/sign-in.service';
import { logForwarded } from './forwarded-probe';
import { WebSession, webBody } from './web-session';

const r = routes.identity;
const ENDED = 'This session has ended. Sign in again.';

/**
 * Sign-in routes. `req.ip` is the client's address as the trusted proxy hop reported it (platform/http.ts), and keys
 * the per-network limits. A web client (`x-skillrx-client: web`) gets its refresh token in an httpOnly cookie.
 */
@Controller()
export class AuthController {
  private readonly web: WebSession;
  private readonly logForwarded: boolean;
  constructor(
    @Inject(SignInService) private readonly signIn: SignInService,
    @Inject(DEVICE_SIGN_OUT) private readonly devices: DeviceSignOut,
    @Inject(ENV) env: Pick<Env, 'CORS_ORIGINS' | 'AUTH_COOKIE_SAMESITE' | 'AUTH_LOG_FORWARDED' | 'SESSION_HINT_DOMAIN'>,
  ) {
    this.web = new WebSession(env);
    this.logForwarded = env.AUTH_LOG_FORWARDED;
  }

  @Get(r.terms.path)
  terms(): Terms {
    return r.terms.response.parse(this.signIn.terms());
  }

  @Post(r.startSignIn.path)
  @HttpCode(200)
  async start(@Body() body: unknown, @Req() req: FastifyRequest): Promise<StartSignInResponse> {
    logForwarded(this.logForwarded, 'start', req);
    const b = parseBody(r.startSignIn.body, body);
    return r.startSignIn.response.parse(await this.signIn.start(b.phone, b.channel, req.ip));
  }

  @Post(r.verifySignIn.path)
  @HttpCode(200)
  async verify(@Body() body: unknown, @Req() req: FastifyRequest, @Res({ passthrough: true }) reply: FastifyReply): Promise<Session> {
    logForwarded(this.logForwarded, 'verify', req);
    const b = parseBody(r.verifySignIn.body, body);
    const web = this.web.wants(req);
    const session = await this.signIn.verify(b.phone, b.code, b.termsVersion, req.ip, new Date(), b.adMeasurement);
    if (web) this.web.set(reply, session.refreshToken!);
    return r.verifySignIn.response.parse(session);
  }

  @Post(r.refresh.path)
  @HttpCode(200)
  async refresh(@Body() body: unknown, @Req() req: FastifyRequest, @Res({ passthrough: true }) reply: FastifyReply): Promise<Session> {
    const b = parseBody(r.refresh.body, body);
    const web = this.web.wants(req);
    const token = this.web.tokenOf(req, b, web);
    if (!token) {
      // A web tab with no cookie left: the site's hint goes too, so the website stops offering "Open SkillRx".
      if (web) this.web.clear(reply);
      throw new AppError('UNAUTHENTICATED', ENDED);
    }
    try {
      const session = await this.signIn.refresh(token);
      if (web) this.web.set(reply, session.refreshToken!);
      return r.refresh.response.parse(web ? webBody(session, !b.refreshToken) : session);
    } catch (e) {
      // A cookie that no longer works is taken away, so the browser stops sending it.
      if (web && !b.refreshToken && e instanceof AppError && e.code === 'UNAUTHENTICATED') this.web.clear(reply);
      throw e;
    }
  }

  @Post(r.signOut.path)
  @HttpCode(200)
  async signOut(@Body() body: unknown, @Req() req: FastifyRequest, @Res({ passthrough: true }) reply: FastifyReply): Promise<SignOutResponse> {
    const b = parseBody(r.signOut.body, body);
    const web = this.web.wants(req);
    const token = this.web.tokenOf(req, b, web);
    const doctorId = token ? await this.signIn.signOut(token) : null;
    // The install stops getting this doctor's reminders: only the doctor whose session the refresh token proves, so a
    // stranger holding someone's push token cannot unregister it. A failure here never keeps anyone signed in.
    if (b.pushToken && doctorId)
      await this.devices
        .forgetPushToken(b.pushToken, doctorId)
        .catch((e: unknown) => log.warn('SIGN_OUT_PUSH_FORGET_FAILED', e instanceof Error ? e.message : String(e)));
    if (web) this.web.clear(reply);
    return { ok: true };
  }
}
