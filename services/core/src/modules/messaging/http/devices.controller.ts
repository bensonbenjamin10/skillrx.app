import { Body, Controller, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes, type PushDeviceResponse } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { PushDevicesService } from '../service/devices.service';

const r = routes.messaging;

/** The signed-in doctor's devices that can receive push notifications. */
@Controller()
@UseGuards(AuthGuard)
export class DevicesController {
  constructor(@Inject(PushDevicesService) private readonly devices: PushDevicesService) {}

  @Post(r.registerPushDevice.path)
  @HttpCode(200)
  async register(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<PushDeviceResponse> {
    return r.registerPushDevice.response.parse(await this.devices.register(doctorId, parseBody(r.registerPushDevice.body, body)));
  }
}
