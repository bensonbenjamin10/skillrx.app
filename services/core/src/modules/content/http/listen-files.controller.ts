import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { MEDIA_PASS_PARAM } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { TokenService } from '../../identity';
import { ListenService } from '../service/listen.service';

const KEY = /^([0-9a-f]{64})\.mp3$/;
/** A recorded file's name under its key's folder in the bucket: the lease token of the claim that wrote it. */
const CLAIM = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.mp3$/;
const HEX = /^[0-9a-f]{64}$/;

/**
 * Listen's audio files (R1-25 P2a), for signed-in doctors only, with the media pass pictures use (`GET /v1/media/pass`).
 * `GET /media/listen/<key>.mp3?p=<pass>` answers a 302 to where the bytes are, so they (and Range requests) never pass
 * through Railway: in P2a only locally, to the in-process bucket's byte route below; P2b points it at a signed URL of
 * the real bucket. Both paths are static before `/media/:sha256/:file` (pictures), so they never reach that controller.
 */
@Controller('media')
export class ListenFilesController {
  constructor(
    @Inject(ListenService) private readonly listen: ListenService,
    @Inject(TokenService) private readonly tokens: TokenService,
  ) {}

  private check(file: string, pass: unknown, shape: RegExp): { key: string; pass: string } {
    if (typeof pass !== 'string' || !this.tokens.verifyMediaPass(pass, new Date())) throw new AppError('UNAUTHENTICATED', 'Sign in to listen.');
    const m = shape.exec(file);
    if (!m) throw new AppError('NOT_FOUND', 'No such recording.');
    return { key: m[1] ?? m[0], pass };
  }

  @Get('listen/:file')
  async file(@Param('file') file: string, @Query(MEDIA_PASS_PARAM) pass: unknown, @Res() reply: FastifyReply) {
    const c = this.check(file, pass, KEY);
    const to = await this.listen.fileLocation(c.key, c.pass);
    return reply.status(302).header('location', to).header('cache-control', 'private, no-store').send();
  }

  /** The in-process bucket's bytes: APP_ENV=local only (404 elsewhere), so the dev voice can be heard with no bucket. */
  @Get('listen-local/:key/:file')
  async local(@Param('key') key: string, @Param('file') file: string, @Query(MEDIA_PASS_PARAM) pass: unknown, @Res() reply: FastifyReply) {
    this.check(file, pass, CLAIM);
    if (!HEX.test(key)) throw new AppError('NOT_FOUND', 'No such recording.');
    const bytes = await this.listen.localFile(`${key}/${file}`);
    return reply
      .status(200)
      .header('content-type', 'audio/mpeg')
      .header('cache-control', 'private, max-age=31536000, immutable')
      .header('x-content-type-options', 'nosniff')
      .header('cross-origin-resource-policy', 'cross-origin')
      .send(Buffer.from(bytes));
  }
}
