// The messaging context's public entry. Other contexts import only from here.
export { MessagingModule } from './messaging.module';
export { PushDevicesService } from './service/devices.service';
export { ReminderDeliveryService, type PushReminder, type WhatsAppReminder } from './service/reminder-delivery.service';
export { DeliveryReceiptsService } from './service/receipts.service';
export type { SettledDelivery, DeliveryChannel } from './repository/deliveries';
export { PUSH, WHATSAPP, type PushMessage, type PushPort, type PushReceipt, type PushTicket, type WhatsAppPort, type WhatsAppInbound, type WhatsAppResult, type WhatsAppStatus } from './service/channels';
export type { DeliveryOutcome, PushFailure, ReceiptOutcome, WhatsAppFailure } from './domain/delivery';
// Account deletion: this context's part of an erasure, bound into DOCTOR_ERASERS in app.module (platform/erasure.ts).
export { MessagingEraser } from './repository/eraser.repository';
