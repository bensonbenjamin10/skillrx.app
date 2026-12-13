import { Body, Controller, Get, HttpCode, Inject, Post, Res, UseGuards } from '@nestjs/common';
import { routes, type AccountDeletion, type KeepAccountResponse, type RequestDeletionResponse } from '@skillrx/contracts';
import type { FastifyReply } from 'fastify';
import { ENV, type Env } from '../../../config/env';
import { parseBody } from '../../../platform/contract';
import { AccountDeletionService } from '../service/account-deletion.service';
import { AuthGuard, CurrentDoctor } from './auth.guard';
import { WebSession } from './web-session';

const r = routes.account;

/** Delete my account (R1-43): the screen's read, the ask, and Keep. */
@Controller()
@UseGuards(AuthGuard)
export class AccountController {
  private readonly web: WebSession;
  constructor(
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
    @Inject(ENV) env: Pick<Env, 'CORS_ORIGINS' | 'AUTH_COOKIE_SAMESITE' | 'SESSION_HINT_DOMAIN'>,
  ) {
    this.web = new WebSession(env);
  }

  @Get(r.deletion.path)
  async read(@CurrentDoctor() doctorId: string): Promise<AccountDeletion> {
    return r.deletion.response.parse(await this.deletion.read(doctorId));
  }

  @Post(r.requestDeletion.path)
  @HttpCode(200)
  async ask(@CurrentDoctor() doctorId: string, @Body() body: unknown, @Res({ passthrough: true }) reply: FastifyReply): Promise<RequestDeletionResponse> {
    const b = parseBody(r.requestDeletion.body, body);
    const recorded = await this.deletion.ask(doctorId, b.requestId);
    // Every session is ended, so the web's refresh cookie is taken away too. No origin check here: the bearer token
    // proved who asks, and a recorded request must never be answered with a refusal.
    this.web.clear(reply);
    return r.requestDeletion.response.parse(recorded);
  }

  @Post(r.keepAccount.path)
  @HttpCode(200)
  async keep(@CurrentDoctor() doctorId: string): Promise<KeepAccountResponse> {
    return r.keepAccount.response.parse(await this.deletion.keep(doctorId));
  }
}
