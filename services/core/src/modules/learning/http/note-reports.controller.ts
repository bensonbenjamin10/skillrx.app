import { Body, Controller, Delete, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type NoteReportResponse, type NoteReportUndone } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { NoteReportsService } from '../service/note-reports.service';

const r = routes.noteReports;

/** "Report an error" in a note, and its Undo (R1-271). Free: the meter is never asked. */
@Controller()
@UseGuards(AuthGuard)
export class NoteReportsController {
  constructor(@Inject(NoteReportsService) private readonly reports: NoteReportsService) {}

  @Post(r.report.path)
  @HttpCode(200)
  async report(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<NoteReportResponse> {
    return r.report.response.parse(await this.reports.report(doctorId, parseBody(r.report.body, body)));
  }

  @Delete(r.undo.path)
  async undo(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<NoteReportUndone> {
    return r.undo.response.parse(await this.reports.undo(doctorId, parseParams(r.undo.params, params).id));
  }
}
