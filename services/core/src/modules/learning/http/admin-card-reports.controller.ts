import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { CardReportsQuery, routes, type CardReportList } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { RecallService } from '../service/recall.service';

const r = routes.recall;

/**
 * Card reports for reviewers (R1-07 revision 2, review H2): what doctors reported, grouped by topic, live version and
 * source, so a reviewer can find the block and fix it. Admin only; called by the ops connector's `list_card_reports`.
 */
@Controller()
@UseGuards(AdminGuard)
export class AdminCardReportsController {
  constructor(@Inject(RecallService) private readonly recall: RecallService) {}

  @Get(r.cardReports.path)
  async list(@Query() query: unknown): Promise<CardReportList> {
    const q = parseBody(CardReportsQuery, query ?? {});
    return r.cardReports.response.parse(await this.recall.reportGroups(q.limit));
  }
}
