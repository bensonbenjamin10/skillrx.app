import { Body, Controller, Get, Inject, Put, UseGuards } from '@nestjs/common';
import { routes, type PathProfileResponse, type ReminderResponse } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { ProfileService } from '../service/profile.service';

const r = routes.path;

@Controller()
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(@Inject(ProfileService) private readonly profiles: ProfileService) {}

  @Get(r.getProfile.path)
  async get(@CurrentDoctor() doctorId: string): Promise<PathProfileResponse> {
    return r.getProfile.response.parse(await this.profiles.get(doctorId));
  }

  @Put(r.updateProfile.path)
  async update(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<PathProfileResponse> {
    return r.updateProfile.response.parse(await this.profiles.update(doctorId, parseBody(r.updateProfile.body, body)));
  }

  @Put(r.putReminder.path)
  async reminder(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<ReminderResponse> {
    return r.putReminder.response.parse(await this.profiles.setReminder(doctorId, parseBody(r.putReminder.body, body)));
  }
}
