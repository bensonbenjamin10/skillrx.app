import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { NoteReportsQuery, routes, type NoteReportList } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { NoteReportsService } from '../service/note-reports.service';

/** Errors doctors reported in notes (R1-270), for reviewers. Admin only; the ops connector's `list_note_reports`. No doctor is named. */
@Controller()
@UseGuards(AdminGuard)
export class AdminNoteReportsController {
  constructor(@Inject(NoteReportsService) private readonly reports: NoteReportsService) {}

  @Get(routes.noteReports.list.path)
  async list(@Query() query: unknown): Promise<NoteReportList> {
    return routes.noteReports.list.response.parse(await this.reports.groups(parseBody(NoteReportsQuery, query ?? {}).limit));
  }
}
