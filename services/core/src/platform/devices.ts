/**
 * Port: an install signed out, so its push token must stop getting the doctor's reminders. Owned by neither context:
 * identity (sign-out) calls it, and the composition root (`app.module.ts`) binds it to messaging's PushDevicesService,
 * so identity never imports messaging (which guards its routes with identity's AuthGuard).
 */
export interface DeviceSignOut {
  /** Forgets this push token if it is registered to this doctor. Never throws for an unknown token. */
  forgetPushToken(token: string, doctorId: string): Promise<void>;
}
export const DEVICE_SIGN_OUT = Symbol('DEVICE_SIGN_OUT');
