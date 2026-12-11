import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type MeterResponse, type PlansResponse, type TopicMeterResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { MeterService } from '../service/meter.service';
import { PlansService } from '../service/plans.service';

const r = routes.billing;

/** The signed-in doctor's reading meter and the plans on offer. */
@Controller()
@UseGuards(AuthGuard)
export class MeterController {
  constructor(
    @Inject(MeterService) private readonly meter: MeterService,
    @Inject(PlansService) private readonly plans: PlansService,
  ) {}

  @Get(r.meter.path)
  async get(@CurrentDoctor() doctorId: string): Promise<MeterResponse> {
    return r.meter.response.parse({ meter: await this.meter.meter(doctorId) });
  }

  @Get(r.topicMeter.path)
  async topic(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<TopicMeterResponse> {
    return r.topicMeter.response.parse({ meter: await this.meter.topicMeter(doctorId, parseParams(r.topicMeter.params, params).slug) });
  }

  @Post(r.beat.path)
  @HttpCode(200)
  async beat(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<TopicMeterResponse> {
    return r.beat.response.parse({ meter: await this.meter.beat(doctorId, parseBody(r.beat.body, body)) });
  }

  @Get(r.plans.path)
  list(): PlansResponse {
    return r.plans.response.parse(this.plans.plans());
  }
}
