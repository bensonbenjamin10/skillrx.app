import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { routes, type BookList, type BookToc, type TopicRead } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { AuthGuard } from '../../identity';
import { ReaderService } from '../service/reader.service';

const r = routes.content;

/** Learners: live topics only. Any signed-in doctor; access by plan is the meter's job (R1-08). */
@Controller()
@UseGuards(AuthGuard)
export class ReaderController {
  constructor(@Inject(ReaderService) private readonly reader: ReaderService) {}

  @Get(r.topic.path)
  async topic(@Param() params: unknown): Promise<TopicRead> {
    return r.topic.response.parse(await this.reader.topic(parseParams(r.topic.params, params).slug));
  }

  @Get(r.books.path)
  async books(): Promise<BookList> {
    return r.books.response.parse(await this.reader.books());
  }

  @Get(r.bookToc.path)
  async toc(@Param() params: unknown): Promise<BookToc> {
    return r.bookToc.response.parse(await this.reader.toc(parseParams(r.bookToc.params, params).slug));
  }
}
