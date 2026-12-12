import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { routes, type RxReportList, RxReportsQuery } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { AskRxService } from '../service/ask-rx.service';

/**
 * Answers of Rx that doctors reported (R1-21), newest first, so a reviewer can read the question, the answer and the
 * line it was asked about. Admin only; called by the ops connector's `list_rx_reports`. No doctor is named.
 */
@Controller()
@UseGuards(AdminGuard)
export class AdminRxReportsController {
  constructor(@Inject(AskRxService) private readonly rx: AskRxService) {}

  @Get(routes.rxAsk.reports.path)
  async list(@Query() query: unknown): Promise<RxReportList> {
    return routes.rxAsk.reports.response.parse(await this.rx.reports(parseBody(RxReportsQuery, query ?? {}).limit));
  }
}
