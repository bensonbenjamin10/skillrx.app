import { Body, Controller, Get, HttpCode, Inject, Post, Req } from '@nestjs/common';
import { routes, type Session, type SignOutResponse, type StartSignInResponse, type Terms } from '@skillrx/contracts';
import type { FastifyRequest } from 'fastify';
import { parseBody } from '../../../platform/contract';
import { SignInService } from '../service/sign-in.service';

const r = routes.identity;

@Controller()
export class AuthController {
  constructor(@Inject(SignInService) private readonly signIn: SignInService) {}

  @Get(r.terms.path)
  terms(): Terms {
    return r.terms.response.parse(this.signIn.terms());
  }

  @Post(r.startSignIn.path)
  @HttpCode(200)
  async start(@Body() body: unknown, @Req() req: FastifyRequest): Promise<StartSignInResponse> {
    const b = parseBody(r.startSignIn.body, body);
    return r.startSignIn.response.parse(await this.signIn.start(b.phone, b.channel, req.ip));
  }

  @Post(r.verifySignIn.path)
  @HttpCode(200)
  async verify(@Body() body: unknown): Promise<Session> {
    const b = parseBody(r.verifySignIn.body, body);
    return r.verifySignIn.response.parse(await this.signIn.verify(b.phone, b.code, b.termsVersion));
  }

  @Post(r.refresh.path)
  @HttpCode(200)
  async refresh(@Body() body: unknown): Promise<Session> {
    const b = parseBody(r.refresh.body, body);
    return r.refresh.response.parse(await this.signIn.refresh(b.refreshToken));
  }

  @Post(r.signOut.path)
  @HttpCode(200)
  async signOut(@Body() body: unknown): Promise<SignOutResponse> {
    const b = parseBody(r.signOut.body, body);
    await this.signIn.signOut(b.refreshToken);
    return { ok: true };
  }
}
