// The engagement context's public entry. Other contexts import only from here.
export { EngagementModule } from './engagement.module';
export { RemindersService, type TickReport } from './service/reminders.service';
// Account deletion: this context's part of an erasure, bound into DOCTOR_ERASERS in app.module (platform/erasure.ts).
export { EngagementEraser } from './repository/eraser.repository';
// The website's waitlist (ADR-0022): its sealer port, bound by the composition root (adapters/phone-sealer.provider.ts).
export { PHONE_SEALER, type PhoneSealer } from './service/phone-sealer';
