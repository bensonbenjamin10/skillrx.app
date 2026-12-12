import { Controller, Get, Inject, Param, Res } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { AppError } from '../../../platform/errors';
import { MediaService } from '../service/media.service';

/**
 * `GET /media/<sha256>/<width>.webp`: a stored size of a picture in the library, public and immutable (ADR-0008 §4).
 * Outside /v1 because it is a file, not a JSON call (`imagePath` in @skillrx/contracts builds the path). The path is
 * the file's own hash, so it can be cached for a year: the bytes behind it never change. Unknown hash or size: 404.
 */
@Controller('media')
export class MediaFilesController {
  constructor(@Inject(MediaService) private readonly media: MediaService) {}

  @Get(':sha256/:file')
  async file(@Param('sha256') sha256: string, @Param('file') file: string, @Res() reply: FastifyReply) {
    const m = /^([1-9][0-9]{1,4})\.webp$/.exec(file);
    const found = m ? await this.media.variant(sha256, Number(m[1])) : null;
    if (!found) throw new AppError('NOT_FOUND', 'No such picture.');
    return reply
      .status(200)
      .header('content-type', found.contentType)
      .header('cache-control', 'public, max-age=31536000, immutable')
      .header('x-content-type-options', 'nosniff')
      .header('cross-origin-resource-policy', 'cross-origin')
      .send(Buffer.from(found.bytes));
  }
}
