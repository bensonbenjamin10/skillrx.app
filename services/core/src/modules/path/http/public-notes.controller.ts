import { Controller, Get, Header, Inject } from '@nestjs/common';
import { routes, type PublicNotes } from '@skillrx/contracts';
import { PublicNotesService } from '../service/public-notes.service';

const r = routes.publicSite;

/** The live notes by name, for the public website (no sign-in). It says nothing about any doctor, so it may sit in a shared cache. */
@Controller()
export class PublicNotesController {
  constructor(@Inject(PublicNotesService) private readonly notes: PublicNotesService) {}

  @Get(r.notes.path)
  @Header('cache-control', 'public, max-age=300')
  async list(): Promise<PublicNotes> {
    return r.notes.response.parse(await this.notes.list());
  }
}
