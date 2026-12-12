import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type MediaPass } from '@skillrx/contracts';
import { AuthGuard, CurrentDoctor, TokenService } from '../../identity';

const r = routes.media;

/**
 * `GET /v1/media/pass`: the signed-in doctor's pass for loading note pictures (Benson, 12 Dec: pictures are for
 * signed-in doctors only). A picture tag cannot send a bearer token, so the reader puts this pass in the picture's url.
 */
@Controller()
@UseGuards(AuthGuard)
export class MediaPassController {
  constructor(@Inject(TokenService) private readonly tokens: TokenService) {}

  @Get(r.pass.path)
  pass(@CurrentDoctor() doctorId: string): MediaPass {
    const { pass, expiresAt } = this.tokens.signMediaPass(doctorId, new Date());
    return r.pass.response.parse({ pass, expiresAt: expiresAt.toISOString() });
  }
}
