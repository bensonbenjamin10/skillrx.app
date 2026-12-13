import { Body, Controller, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { ContentsImportService } from '../service/contents-import.service';
import { actorOf } from './actor';

const r = routes.content;

/** Admin: a book's numbered contents, read as stored and imported whole from its reviewed file (preview, then import). */
@Controller()
@UseGuards(AdminGuard)
export class AdminContentsController {
  constructor(@Inject(ContentsImportService) private readonly contents: ContentsImportService) {}

  @Get(r.bookContents.path)
  async stored(@Param() params: unknown) {
    return r.bookContents.response.parse(await this.contents.stored(parseParams(r.bookContents.params, params).slug));
  }

  @Post(r.previewContents.path)
  @HttpCode(200)
  async preview(@Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.previewContents.params, params);
    return r.previewContents.response.parse(await this.contents.preview(p.slug, parseBody(r.previewContents.body, body)));
  }

  @Put(r.importContents.path)
  async import(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.importContents.params, params);
    return r.importContents.response.parse(await this.contents.import(p.slug, parseBody(r.importContents.body, body), actorOf(doctorId)));
  }
}
