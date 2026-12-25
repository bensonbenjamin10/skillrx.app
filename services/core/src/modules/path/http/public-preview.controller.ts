import { Controller, Get, Header, Inject, Param, Query } from '@nestjs/common';
import { routes, type PublicPathPreview } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { DEFAULT_CHOICE } from '../domain/public-preview';
import { PublicPreviewService } from '../service/public-preview.service';

const r = routes.publicSite;

/**
 * The plan preview for the public website (no sign-in): what the catalogue and the published notes show anyone.
 * It says nothing about any doctor, so it may sit in a shared cache. An error is never cached (the error filter).
 */
@Controller()
export class PublicPreviewController {
  constructor(@Inject(PublicPreviewService) private readonly previews: PublicPreviewService) {}

  @Get(r.pathPreview.path)
  @Header('cache-control', 'public, max-age=300')
  async first(): Promise<PublicPathPreview> {
    return r.pathPreview.response.parse(await this.previews.preview(DEFAULT_CHOICE));
  }

  @Get(r.pathPreviewFor.path)
  @Header('cache-control', 'public, max-age=300')
  async chosen(@Param() params: unknown, @Query() query: unknown): Promise<PublicPathPreview> {
    // A malformed date is a refusal in words (VALIDATION_FAILED), as a date onboarding refuses is.
    const { date } = parseBody(r.pathPreviewFor.query, query ?? {});
    return r.pathPreviewFor.response.parse(await this.previews.preview(parseParams(r.pathPreviewFor.params, params), new Date(), date));
  }
}
