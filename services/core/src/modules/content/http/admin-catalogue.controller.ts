import { Body, Controller, Get, Inject, Param, Put, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { BooksService } from '../service/catalogue.service';
import { PublishingService } from '../service/publishing.service';
import { actorOf } from './actor';

const r = routes.content;

/** Admin (phase 1: called by the ops connector in process, ADR pending): books, chapters, the topic list, the audit trail. */
@Controller()
@UseGuards(AdminGuard)
export class AdminCatalogueController {
  constructor(
    @Inject(BooksService) private readonly books: BooksService,
    @Inject(PublishingService) private readonly publishing: PublishingService,
  ) {}

  @Put(r.upsertBook.path)
  async upsertBook(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.upsertBook.params, params);
    return r.upsertBook.response.parse(await this.books.upsertBook(p.slug, parseBody(r.upsertBook.body, body), actorOf(doctorId)));
  }

  @Put(r.upsertChapter.path)
  async upsertChapter(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.upsertChapter.params, params);
    return r.upsertChapter.response.parse(await this.books.upsertChapter(p.slug, p.number, parseBody(r.upsertChapter.body, body), actorOf(doctorId)));
  }

  @Get(r.listTopics.path)
  async listTopics() {
    return r.listTopics.response.parse(await this.publishing.list());
  }

  @Get(r.audit.path)
  async audit() {
    return r.audit.response.parse(await this.publishing.audit());
  }
}
