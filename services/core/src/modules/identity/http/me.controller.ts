import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type Me } from '@skillrx/contracts';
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
}
