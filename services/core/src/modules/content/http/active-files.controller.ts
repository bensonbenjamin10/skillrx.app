import { Controller, Get, Headers, Inject, Param, Res } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { AppError } from '../../../platform/errors';
import { byteRange, frameAncestors, PERMISSIONS_POLICY, REFUSAL_CSP, runBase, runCsp, servedType } from '../service/active-run-headers';
import { ActiveLessonService } from '../service/active-lesson.service';

/**
 * `GET /v1/active/r/<token>/<path>`: a file of an active lesson run (ADR-0008 §6; Alpha ADR-0050 §2). The token is the
 * only credential: no bearer, no cookie. The one route that serves HTML, so it sets its own headers: a CSP that names the
 * run path, `frame-ancestors` for the learner web, and CORS `*` without credentials (a sandboxed frame has an opaque
 * origin, so its own fetches are cross-origin to us). A file, not JSON, so it is outside the /v1 contract.
 */
@Controller('v1/active')
export class ActiveFilesController {
  constructor(@Inject(ActiveLessonService) private readonly lessons: ActiveLessonService) {}

  @Get('r/*')
  async file(@Param('*') rest: string | undefined, @Headers('range') range: string | undefined, @Headers('if-none-match') etag: string | undefined, @Res() reply: FastifyReply) {
    reply.removeHeader('access-control-allow-credentials');
    reply
      .header('access-control-allow-origin', '*')
      .header('cross-origin-resource-policy', 'cross-origin')
      .header('x-content-type-options', 'nosniff')
      .header('referrer-policy', 'no-referrer')
      .header('permissions-policy', PERMISSIONS_POLICY)
      .header('x-robots-tag', 'noindex')
      .header('content-security-policy', REFUSAL_CSP)
      .header('cache-control', 'no-store');
    const at = (rest ?? '').indexOf('/');
    if (at < 0) throw new AppError('NOT_FOUND', 'Not found.');
    const token = rest!.slice(0, at);
    const file = await this.lessons.file(token, rest!.slice(at + 1));
    const origin = this.lessons.apiOrigin();
    if (!origin) throw new AppError('NOT_FOUND', 'Not found.');
    const { origins, local } = this.lessons.frameOrigins();
    reply
      .header('content-security-policy', runCsp(runBase(origin, token), frameAncestors(origins, local)))
      .header('cache-control', 'private, max-age=7200')
      .header('etag', `"${file.sha256}"`)
      .header('accept-ranges', 'bytes')
      .header('content-type', servedType(file.contentType));
    if (etag === `"${file.sha256}"`) return reply.status(304).send();
    const part = byteRange(range, file.data.length);
    if (part === 'unsatisfiable') return reply.status(416).header('content-range', `bytes */${file.data.length}`).send();
    if (part) return reply.status(206).header('content-range', `bytes ${part.start}-${part.end}/${file.data.length}`).send(file.data.subarray(part.start, part.end + 1));
    return reply.status(200).send(file.data);
  }
}
