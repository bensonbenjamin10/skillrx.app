import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { RolesService } from '../service/roles.service';
import { AuthGuard } from './auth.guard';

/**
 * Requires a signed-in admin. Checks the access token (AuthGuard), then the doctor's role on THIS request, so a phone
 * taken off ADMIN_PHONES stops working at once rather than when its token expires. Use alone (it includes AuthGuard);
 * read the admin with @CurrentDoctor(). Any context imports it from identity's index.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    @Inject(AuthGuard) private readonly auth: AuthGuard,
    @Inject(RolesService) private readonly roles: RolesService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    this.auth.canActivate(ctx);
    const doctorId = ctx.switchToHttp().getRequest<FastifyRequest & { doctorId?: string }>().doctorId!;
    const role = await this.roles.roleOf(doctorId);
    if (role === null) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    if (role !== 'admin') {
      log.warn('ADMIN_REFUSED', 'a non-admin called an admin route', { doctorId });
      throw new AppError('FORBIDDEN', 'This needs an admin.');
    }
    return true;
  }
}
