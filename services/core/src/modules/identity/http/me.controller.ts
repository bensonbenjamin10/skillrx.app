import { Body, Controller, Get, Inject, Patch, UseGuards } from '@nestjs/common';
import { routes, type Me } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { publicNameOf } from '../domain/public-name';
import { AccountDeletionService } from '../service/account-deletion.service';
import { RolesService } from '../service/roles.service';
import { SignInService } from '../service/sign-in.service';
import { AuthGuard, CurrentDoctor } from './auth.guard';

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  constructor(
    @Inject(SignInService) private readonly signIn: SignInService,
    @Inject(RolesService) private readonly roles: RolesService,
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
  ) {}

  @Get(routes.identity.me.path)
  async me(@CurrentDoctor() doctorId: string): Promise<Me> {
    const me = await this.signIn.me(doctorId);
    return routes.identity.me.response.parse(await this.wire(me));
  }

  @Patch(routes.identity.updateMe.path)
  async update(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<Me> {
    const b = parseBody(routes.identity.updateMe.body, body);
    const me = await this.signIn.rename(doctorId, b.displayName);
    return routes.identity.updateMe.response.parse(await this.wire(me));
  }

  private async wire(me: Omit<Me, 'role' | 'publicName' | 'deletion'>): Promise<Me> {
    // An open request to delete the account travels with the doctor, so the app holds them on "Keep your account?".
    return { ...me, publicName: publicNameOf(me.displayName, me.credentials), role: this.roles.roleOfPhone(me.phone), deletion: await this.deletion.openRequest(me.id) };
  }
}
