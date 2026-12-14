/**
 * Port: whether a doctor has finished a note yet. Identity's Me read needs it for the ad measurement screen's lede
 * ("when you finish your first note, pay or get a refund" until she has, ADR-0023); learning knows. Bound at the
 * composition root (`app.module.ts`) to learning's ProgressService, so identity never imports learning (which guards
 * its routes with identity's AuthGuard).
 */
export interface FirstNote {
  firstNoteDone(doctorId: string): Promise<boolean>;
}
export const FIRST_NOTE = Symbol('FIRST_NOTE');
