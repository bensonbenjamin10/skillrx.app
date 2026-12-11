import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type AiProbeResponse } from '@skillrx/contracts';
import { AdminGuard } from '../../identity';
import { AiProbeService } from '../service/probe.service';

const r = routes.ai;

/** Admin only: does Rx's model answer on this deployment (the connector's `check_ai`). */
@Controller()
@UseGuards(AdminGuard)
export class AiProbeController {
  constructor(@Inject(AiProbeService) private readonly probe: AiProbeService) {}

  @Get(r.probe.path)
  async check(): Promise<AiProbeResponse> {
    return r.probe.response.parse(await this.probe.probe());
  }
}
