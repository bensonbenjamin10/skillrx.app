import { Controller, Get, Header, Inject, Param } from '@nestjs/common';
import { routes, type PublicUpdate, type PublicUpdates } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { UpdatesPublicReadingService } from '../service/public-reading.service';

const r = routes.publicSite;

/** Signed-off updates for the public website (no sign-in). Nothing here is about any doctor, so it may sit in a shared cache. */
@Controller()
export class PublicUpdatesController {
  constructor(@Inject(UpdatesPublicReadingService) private readonly reading: UpdatesPublicReadingService) {}

  @Get(r.updates.path)
  @Header('cache-control', 'public, max-age=300')
  async list(): Promise<PublicUpdates> {
    return r.updates.response.parse(await this.reading.list());
  }

  @Get(r.update.path)
  @Header('cache-control', 'public, max-age=300')
  async one(@Param() params: unknown): Promise<PublicUpdate> {
    return r.update.response.parse(await this.reading.one(parseParams(r.update.params, params).slug));
  }
}
