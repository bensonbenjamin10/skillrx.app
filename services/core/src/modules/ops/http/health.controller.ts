import { Controller, Get, Inject } from '@nestjs/common';
import { routes, type HealthResponse } from '@skillrx/contracts';
import { HealthService } from '../service/health.service';

@Controller()
export class HealthController {
  constructor(@Inject(HealthService) private readonly health: HealthService) {}

  @Get(routes.ops.health.path)
  async get(): Promise<HealthResponse> {
    return routes.ops.health.response.parse(await this.health.check());
  }
}
