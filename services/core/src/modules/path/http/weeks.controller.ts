import { Body, Controller, Get, HttpCode, Inject, Post, Put, UseGuards } from '@nestjs/common';
import { routes, type WeeksResponse, type WeeksWritten } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { WeeksService } from '../service/weeks.service';

const r = routes.path;

/** Your weeks (Plan with Rx, ADR-0018): the doctor's set days and what they asked to read first. */
@Controller()
@UseGuards(AuthGuard)
export class WeeksController {
  constructor(@Inject(WeeksService) private readonly weeks: WeeksService) {}

  @Get(r.weeks.path)
  async get(@CurrentDoctor() doctorId: string): Promise<WeeksResponse> {
    return r.weeks.response.parse(await this.weeks.get(doctorId));
  }

  @Put(r.putWeeks.path)
  async put(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<WeeksWritten> {
    return r.putWeeks.response.parse(await this.weeks.put(doctorId, parseBody(r.putWeeks.body, body)));
  }

  @Post(r.clearWeeks.path)
  @HttpCode(200)
  async clear(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<WeeksWritten> {
    return r.clearWeeks.response.parse(await this.weeks.clear(doctorId, parseBody(r.clearWeeks.body, body)));
  }
}
