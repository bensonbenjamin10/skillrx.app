import { Module } from '@nestjs/common';
import { DevicesController } from './http/devices.controller';
import { PUSH_DEVICES } from './repository/devices';
import { DrizzlePushDevices } from './repository/devices.repository';
import { PushDevicesService } from './service/devices.service';

/** Owns how Rx reaches a doctor: today, the devices that accept push notifications. Sending comes later (PushPort). */
@Module({
  controllers: [DevicesController],
  providers: [PushDevicesService, { provide: PUSH_DEVICES, useClass: DrizzlePushDevices }],
})
export class MessagingModule {}
