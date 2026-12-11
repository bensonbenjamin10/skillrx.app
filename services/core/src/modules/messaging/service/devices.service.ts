import { Inject, Injectable } from '@nestjs/common';
import type { PushDeviceResponse, RegisterPushDeviceBody } from '@skillrx/contracts';
import type { DeviceSignOut } from '../../../platform/devices';
import { log } from '../../../platform/log';
import { PUSH_DEVICES, type PushDevices } from '../repository/devices';

/**
 * Where Rx can reach a doctor by push (spine step 9: asked only after the first win). Also the `DeviceSignOut` port
 * (platform/devices.ts): an install that signs out stops getting that doctor's reminders.
 */
@Injectable()
export class PushDevicesService implements DeviceSignOut {
  constructor(@Inject(PUSH_DEVICES) private readonly devices: PushDevices) {}

  async register(doctorId: string, body: RegisterPushDeviceBody, now = new Date()): Promise<PushDeviceResponse> {
    const d = await this.devices.register(doctorId, body.platform, body.token, now);
    log.info('MESSAGING_PUSH_DEVICE_REGISTERED', 'a push device was registered', { platform: d.platform });
    return { device: { id: d.id, platform: d.platform, registeredAt: d.createdAt.toISOString(), lastSeenAt: d.lastSeenAt.toISOString() } };
  }

  async forgetPushToken(token: string, doctorId: string): Promise<void> {
    if (await this.devices.removeOf(doctorId, token)) log.info('MESSAGING_PUSH_DEVICE_SIGNED_OUT', 'a push device was forgotten on sign-out');
  }
}
