import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { MEDIA_PASS_PARAM } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { TokenService } from '../../identity';
import { MediaService } from '../service/media.service';

/**
 * `GET /media/<sha256>/<width>.webp?p=<pass>`: a stored size of a picture in the library, for signed-in doctors only
 * (ADR-0008 §4; Benson, 12 Dec). The pass comes from `GET /v1/media/pass`; without a good one: 401. Outside /v1 because
 * it is a file, not a JSON call (`picturePath` in @skillrx/contracts builds the url). The path is the file's own hash,
 * so the device may keep it for a year, but only the device: `private` keeps it out of shared caches. Unknown: 404.
 */
@Controller('media')
export class MediaFilesController {
  constructor(
    @Inject(MediaService) private readonly media: MediaService,
    @Inject(TokenService) private readonly tokens: TokenService,
  ) {}

  @Get(':sha256/:file')
  async file(
    @Param('sha256') sha256: string,
    @Param('file') file: string,
    @Query(MEDIA_PASS_PARAM) pass: unknown,
    @Res() reply: FastifyReply,
  ) {
    if (typeof pass !== 'string' || !this.tokens.verifyMediaPass(pass, new Date())) throw new AppError('UNAUTHENTICATED', 'Sign in to see pictures.');
    const m = /^([1-9][0-9]{1,4})\.webp$/.exec(file);
    const found = m ? await this.media.variant(sha256, Number(m[1])) : null;
    if (!found) throw new AppError('NOT_FOUND', 'No such picture.');
    return reply
      .status(200)
      .header('content-type', found.contentType)
      .header('cache-control', 'private, max-age=31536000, immutable')
      .header('x-content-type-options', 'nosniff')
      .header('cross-origin-resource-policy', 'cross-origin')
      .send(Buffer.from(found.bytes));
  }
}
