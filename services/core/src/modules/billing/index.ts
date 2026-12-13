// The billing context's public entry. Other contexts import only from here.
export { BillingModule } from './billing.module';
export { ReadingAccessService } from './service/reading-access.service';
// The plan the "Delete my account" screen shows, bound to ACCOUNT_PLAN in app.module (platform/account-plan.ts).
export { AccountPlanService } from './service/account-plan.service';
export { PAYMENTS, STORE_ENTITLEMENTS, type PaymentsPort, type StoreEntitlementsPort, type OrderCreated, type OrderState, type GatewayPayment } from './service/payments';
export type { EventSummary, PaymentEvent, PaymentEventKind, StoreEvent, StoreEventKind, StoreName } from './domain/subscription';
// Account deletion: this context's part of an erasure, bound into DOCTOR_ERASERS in app.module (platform/erasure.ts).
export { BillingEraser } from './repository/eraser.repository';
