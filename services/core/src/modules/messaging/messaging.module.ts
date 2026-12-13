import { Module } from '@nestjs/common';
import { DevicesController } from './http/devices.controller';
import { PUSH_DEVICES } from './repository/devices';
import { DrizzlePushDevices } from './repository/devices.repository';
import { PushDevicesService } from './service/devices.service';
import { ReminderDeliveryService } from './service/reminder-delivery.service';
import { MessagingEraser } from './repository/eraser.repository';

/**
 * Owns how Rx reaches a doctor: the devices that accept push notifications, and delivery by push and WhatsApp. The
 * PUSH and WHATSAPP ports are provided by the composition root (app.module), which picks the adapters from the env.
 */
@Module({
  controllers: [DevicesController],
  providers: [PushDevicesService, ReminderDeliveryService, { provide: PUSH_DEVICES, useClass: DrizzlePushDevices }, MessagingEraser],
  exports: [PushDevicesService, ReminderDeliveryService, MessagingEraser],
})
export class MessagingModule {}
