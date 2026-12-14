import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { type ListenManifest, routes } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { ListenService } from '../service/listen.service';

const r = routes.listen;

/** Learners: Listen's manifest of a live note at the doctor's depth (R1-25 P2a). Any signed-in doctor. */
@Controller()
@UseGuards(AuthGuard)
export class ListenController {
  constructor(@Inject(ListenService) private readonly listen: ListenService) {}

  @Get(r.manifest.path)
  async manifest(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<ListenManifest> {
    return r.manifest.response.parse(await this.listen.manifest(doctorId, parseParams(r.manifest.params, params).slug));
  }
}
