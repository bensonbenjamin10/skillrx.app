// The billing context's public entry. Other contexts import only from here.
export { BillingModule } from './billing.module';
export { ReadingAccessService } from './service/reading-access.service';
export { PAYMENTS, STORE_ENTITLEMENTS, type PaymentsPort, type StoreEntitlementsPort, type OrderCreated, type OrderState, type GatewayPayment } from './service/payments';
export type { EventSummary, PaymentEvent, PaymentEventKind, StoreEvent, StoreEventKind, StoreName } from './domain/subscription';
// Account deletion: this context's part of an erasure, bound into DOCTOR_ERASERS in app.module (platform/erasure.ts).
export { BillingEraser } from './repository/eraser.repository';
