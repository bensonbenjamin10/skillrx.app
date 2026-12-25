import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import { MEDIA_PASS_PARAM } from '@skillrx/contracts';
import type { FastifyReply } from 'fastify';
import { AppError } from '../../../platform/errors';
import { TokenService } from '../../identity';
import { SpokenService } from '../service/spoken.service';

const KEY = /^([0-9a-f]{64})\.mp3$/;

/** Rx's short recordings (ADR-0041), for signed-in doctors, served as Listen's files are: a 302 to a signed link, or locally the bytes. */
@Controller('media')
export class SpokenFilesController {
  constructor(
    @Inject(SpokenService) private readonly spoken: SpokenService,
    @Inject(TokenService) private readonly tokens: TokenService,
  ) {}

  private check(file: string, pass: unknown): { key: string; pass: string } {
    if (typeof pass !== 'string' || !this.tokens.verifyMediaPass(pass, new Date())) throw new AppError('UNAUTHENTICATED', 'Sign in to listen.');
    const key = KEY.exec(file)?.[1];
    if (!key) throw new AppError('NOT_FOUND', 'No such recording.');
    return { key, pass };
  }

  @Get('spoken/:file')
  async file(@Param('file') file: string, @Query(MEDIA_PASS_PARAM) pass: unknown, @Res() reply: FastifyReply) {
    const c = this.check(file, pass);
    const to = await this.spoken.fileLocation(c.key, c.pass);
    return reply.status(302).header('location', to).header('cache-control', 'private, no-store').send();
  }

  @Get('spoken-local/:file')
  async local(@Param('file') file: string, @Query(MEDIA_PASS_PARAM) pass: unknown, @Res() reply: FastifyReply) {
    const { key } = this.check(file, pass);
    const bytes = await this.spoken.localFile(key);
    return reply
      .status(200)
      .header('content-type', 'audio/mpeg')
      .header('cache-control', 'private, max-age=31536000, immutable')
      .header('x-content-type-options', 'nosniff')
      .header('cross-origin-resource-policy', 'cross-origin')
      .send(Buffer.from(bytes));
  }
}
