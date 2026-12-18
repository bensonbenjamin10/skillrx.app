import { Module } from '@nestjs/common';
import { DevicesController } from './http/devices.controller';
import { WhatsAppStatusController } from './http/whatsapp-status.controller';
import { DELIVERIES } from './repository/deliveries';
import { DrizzleDeliveries } from './repository/deliveries.repository';
import { PUSH_DEVICES } from './repository/devices';
import { DrizzlePushDevices } from './repository/devices.repository';
import { PushDevicesService } from './service/devices.service';
import { DeliveryReceiptsService } from './service/receipts.service';
import { ReminderDeliveryService } from './service/reminder-delivery.service';
import { MessagingEraser } from './repository/eraser.repository';

/**
 * Owns how Rx reaches a doctor: the devices that accept push notifications, delivery by push and WhatsApp, and what
 * the providers later said became of each message (receipts, R1-211 part 2). The
 * PUSH and WHATSAPP ports are provided by the composition root (app.module), which picks the adapters from the env.
 */
@Module({
  controllers: [DevicesController, WhatsAppStatusController],
  providers: [
    PushDevicesService,
    ReminderDeliveryService,
    DeliveryReceiptsService,
    { provide: PUSH_DEVICES, useClass: DrizzlePushDevices },
    { provide: DELIVERIES, useClass: DrizzleDeliveries },
    MessagingEraser,
  ],
  exports: [PushDevicesService, ReminderDeliveryService, DeliveryReceiptsService, MessagingEraser],
})
export class MessagingModule {}
