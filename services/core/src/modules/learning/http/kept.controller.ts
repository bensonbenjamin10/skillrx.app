import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type KeptResponse } from '@skillrx/contracts';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { KeptService } from '../service/kept.service';

const r = routes.kept;

/** What the doctor has kept (ADR-0042), for their page. Read only; meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class KeptController {
  constructor(@Inject(KeptService) private readonly kept: KeptService) {}

  @Get(r.kept.path)
  async summary(@CurrentDoctor() doctorId: string): Promise<KeptResponse> {
    return r.kept.response.parse(await this.kept.summary(doctorId));
  }
}
