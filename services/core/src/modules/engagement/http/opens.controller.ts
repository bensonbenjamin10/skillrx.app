import { Body, Controller, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { OpensService } from '../service/opens.service';

const r = routes.engagement;

/** The signed-in app says it was opened, and from which nudge (R1-211). */
@Controller()
@UseGuards(AuthGuard)
export class OpensController {
  constructor(@Inject(OpensService) private readonly opens: OpensService) {}

  /** 204 with no body. */
  @Post(r.opened.path)
  @HttpCode(204)
  async opened(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<void> {
    await this.opens.opened(doctorId, parseBody(r.opened.body, body ?? {}).message);
  }
}
