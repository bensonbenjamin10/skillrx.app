import { type CanActivate, createParamDecorator, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AppError } from '../../../platform/errors';
import { TokenService } from '../service/tokens';

type AuthedRequest = FastifyRequest & { doctorId?: string };

/** Requires a valid bearer access token. Any context guards its routes with this, imported from identity's index. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(TokenService) private readonly tokens: TokenService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const doctorId = token ? this.tokens.verifyAccess(token, new Date()) : null;
    if (!doctorId) throw new AppError('UNAUTHENTICATED', 'Sign in to continue.');
    req.doctorId = doctorId;
    return true;
  }
}

/** The signed-in doctor's id, set by AuthGuard. */
export const CurrentDoctor = createParamDecorator((_: unknown, ctx: ExecutionContext): string => {
  const id = ctx.switchToHttp().getRequest<AuthedRequest>().doctorId;
  if (!id) throw new AppError('UNAUTHENTICATED', 'Sign in to continue.');
  return id;
});
