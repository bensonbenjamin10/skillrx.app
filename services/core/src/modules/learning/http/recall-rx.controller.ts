import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type RecallAngleResponse, type RecallCheckResponse, type RecallSessionRxResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { RecallRxService } from '../service/recall-rx.service';

const r = routes.recallRx;

/** Rx in recall (R1-26): check a typed answer, a returning card's new angle, the done screen's read. Free like recall. */
@Controller()
@UseGuards(AuthGuard)
export class RecallRxController {
  constructor(@Inject(RecallRxService) private readonly rx: RecallRxService) {}

  @Post(r.check.path)
  @HttpCode(200)
  async check(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<RecallCheckResponse> {
    const { id } = parseParams(r.check.params, params);
    return r.check.response.parse(await this.rx.check(doctorId, id, parseBody(r.check.body, body)));
  }

  @Post(r.angle.path)
  @HttpCode(200)
  async angle(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<RecallAngleResponse> {
    const { id } = parseParams(r.angle.params, params);
    return r.angle.response.parse(await this.rx.angle(doctorId, id, parseBody(r.angle.body, body).sessionId));
  }

  @Get(r.sessionRx.path)
  async sessionRx(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<RecallSessionRxResponse> {
    return r.sessionRx.response.parse(await this.rx.sessionRx(doctorId, parseParams(r.sessionRx.params, params).id));
  }
}
