// The engagement context's public entry. Other contexts import only from here.
export { EngagementModule } from './engagement.module';
export { RemindersService, type TickReport } from './service/reminders.service';
// Account deletion: this context's part of an erasure, bound into DOCTOR_ERASERS in app.module (platform/erasure.ts).
export { EngagementEraser } from './repository/eraser.repository';
