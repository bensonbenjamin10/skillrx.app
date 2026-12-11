import { Inject, Injectable } from '@nestjs/common';
import type { PushDeviceResponse, RegisterPushDeviceBody } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { PUSH_DEVICES, type PushDevices } from '../repository/devices';

/**
 * Where Rx can reach a doctor by push (spine step 9: asked only after the first win). Release 1 keeps the address;
 * sending the daily reminder through a `PushPort` adapter is a later item.
 */
@Injectable()
export class PushDevicesService {
  constructor(@Inject(PUSH_DEVICES) private readonly devices: PushDevices) {}

  async register(doctorId: string, body: RegisterPushDeviceBody, now = new Date()): Promise<PushDeviceResponse> {
    const d = await this.devices.register(doctorId, body.platform, body.token, now);
    log.info('MESSAGING_PUSH_DEVICE_REGISTERED', 'a push device was registered', { platform: d.platform });
    return { device: { id: d.id, platform: d.platform, registeredAt: d.createdAt.toISOString(), lastSeenAt: d.lastSeenAt.toISOString() } };
  }
}
