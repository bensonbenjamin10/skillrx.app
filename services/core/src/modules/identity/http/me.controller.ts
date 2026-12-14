import { Body, Controller, Get, Inject, Patch, Put, UseGuards } from '@nestjs/common';
import { routes, type AdMeasurement, type Me } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { publicNameOf } from '../domain/public-name';
import { AccountDeletionService } from '../service/account-deletion.service';
import { AdMeasurementService } from '../service/ad-measurement.service';
import { RolesService } from '../service/roles.service';
import { SignInService, type MeBase } from '../service/sign-in.service';
import { AuthGuard, CurrentDoctor } from './auth.guard';

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  constructor(
    @Inject(SignInService) private readonly signIn: SignInService,
    @Inject(RolesService) private readonly roles: RolesService,
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
    @Inject(AdMeasurementService) private readonly ads: AdMeasurementService,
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

  /** Me's ad measurement switch (ADR-0023): the value itself, never a flip. */
  @Put(routes.adMeasurement.set.path)
  async setAdMeasurement(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<AdMeasurement> {
    const b = parseBody(routes.adMeasurement.set.body, body);
    return routes.adMeasurement.set.response.parse(await this.ads.set(doctorId, b));
  }

  private async wire({ adAllowed, ...me }: MeBase): Promise<Me> {
    // An open request to delete the account travels with the doctor, so the app holds them on "Keep your account?".
    const [deletion, adMeasurement] = await Promise.all([this.deletion.openRequest(me.id), this.ads.view(me.id, adAllowed)]);
    return { ...me, publicName: publicNameOf(me.displayName, me.credentials), role: this.roles.roleOfPhone(me.phone), deletion, adMeasurement };
  }
}
