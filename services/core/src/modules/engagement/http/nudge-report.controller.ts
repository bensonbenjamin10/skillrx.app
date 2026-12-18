import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { NudgeReportQuery, routes, type NudgeReport } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { NudgeReportService } from '../service/nudge-report.service';

const r = routes.engagement;

/** Admin: the nudge counts per kind (R1-211; the connector's `nudge_report`). */
@Controller()
@UseGuards(AdminGuard)
export class NudgeReportController {
  constructor(@Inject(NudgeReportService) private readonly reports: NudgeReportService) {}

  @Get(r.adminNudgeReport.path)
  async report(@Query() query: unknown): Promise<NudgeReport> {
    return r.adminNudgeReport.response.parse(await this.reports.report(parseBody(NudgeReportQuery, query ?? {}).days ?? 7));
  }
}
