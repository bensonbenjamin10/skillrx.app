/**
 * Port: an install signed out, so its push token must stop getting the doctor's reminders. Owned by neither context:
 * identity (sign-out) calls it, and the composition root (`app.module.ts`) binds it to messaging's PushDevicesService,
 * so identity never imports messaging (which guards its routes with identity's AuthGuard).
 */
export interface DeviceSignOut {
  /** Forgets this push token, whoever it was registered to. Never throws for an unknown token. */
  forgetPushToken(token: string): Promise<void>;
}
export const DEVICE_SIGN_OUT = Symbol('DEVICE_SIGN_OUT');
