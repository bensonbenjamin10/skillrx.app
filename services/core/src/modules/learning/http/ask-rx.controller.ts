import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type RxAskResponse, type RxOpenersResponse, type RxReportResponse, type RxTodayResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { AskRxService } from '../service/ask-rx.service';

const r = routes.rxAsk;

/** Ask Rx (R1-21): the opening questions for a selected line, an ask (answered in the background), its answer, Stop, a report. */
@Controller()
@UseGuards(AuthGuard)
export class AskRxController {
  constructor(@Inject(AskRxService) private readonly rx: AskRxService) {}

  @Post(r.openers.path)
  @HttpCode(200)
  async openers(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<RxOpenersResponse> {
    return r.openers.response.parse(await this.rx.openers(doctorId, parseBody(r.openers.body, body)));
  }

  @Post(r.ask.path)
  @HttpCode(200)
  async ask(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<RxAskResponse> {
    return r.ask.response.parse(await this.rx.ask(doctorId, parseBody(r.ask.body, body)));
  }

  @Get(r.today.path)
  async today(@CurrentDoctor() doctorId: string): Promise<RxTodayResponse> {
    return r.today.response.parse(await this.rx.today(doctorId));
  }

  @Post(r.cancel.path)
  @HttpCode(200)
  async cancel(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<RxAskResponse> {
    return r.cancel.response.parse(await this.rx.cancel(doctorId, parseParams(r.cancel.params, params).id));
  }

  @Get(r.get.path)
  async get(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<RxAskResponse> {
    return r.get.response.parse(await this.rx.get(doctorId, parseParams(r.get.params, params).id));
  }

  @Post(r.report.path)
  @HttpCode(200)
  async report(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<RxReportResponse> {
    const { id } = parseParams(r.report.params, params);
    return r.report.response.parse(await this.rx.report(doctorId, id, parseBody(r.report.body, body ?? {}).reason ?? null));
  }
}
