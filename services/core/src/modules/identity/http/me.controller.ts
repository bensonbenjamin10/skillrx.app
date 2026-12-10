import { Body, Controller, Get, Inject, Patch, UseGuards } from '@nestjs/common';
import { routes, type Me } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { SignInService } from '../service/sign-in.service';
import { AuthGuard, CurrentDoctor } from './auth.guard';

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  constructor(@Inject(SignInService) private readonly signIn: SignInService) {}

  @Get(routes.identity.me.path)
  async me(@CurrentDoctor() doctorId: string): Promise<Me> {
    return routes.identity.me.response.parse(await this.signIn.me(doctorId));
  }

  @Patch(routes.identity.updateMe.path)
  async update(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<Me> {
    const b = parseBody(routes.identity.updateMe.body, body);
    return routes.identity.updateMe.response.parse(await this.signIn.rename(doctorId, b.displayName));
  }
}
