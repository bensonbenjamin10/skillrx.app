/**
 * Port: the doctor's time zone (as their device last sent it; India when it never did). Owned by neither context:
 * bound at the composition root (`app.module.ts`) to path's DoctorZoneService, so learning (recall's reading day)
 * never imports path, which plans from learning.
 */
export interface DoctorZones {
  zoneOf(doctorId: string): Promise<string>;
}
export const DOCTOR_ZONES = Symbol('DOCTOR_ZONES');
