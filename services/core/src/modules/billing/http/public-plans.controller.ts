import { Controller, Get, Header, Inject } from '@nestjs/common';
import { routes, type PublicPlansResponse } from '@skillrx/contracts';
import { PlansService } from '../service/plans.service';

const r = routes.billing;

/**
 * The plans for the public website (no sign-in): configured prices and what a plan opens, also while checkout is not
 * open. Configuration only: it reads no table and says nothing about any doctor, so it may sit in a shared cache.
 */
@Controller()
export class PublicPlansController {
  constructor(@Inject(PlansService) private readonly plans: PlansService) {}

  @Get(r.publicPlans.path)
  @Header('cache-control', 'public, max-age=300')
  list(): PublicPlansResponse {
    return r.publicPlans.response.parse(this.plans.publicPlans());
  }
}
