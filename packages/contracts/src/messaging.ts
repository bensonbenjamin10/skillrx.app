import { z } from 'zod';
import { route } from './route';

/** The platforms a push token comes from. The web has no push service in release 1. */
export const PushPlatform = z.enum(['ios', 'android']);
export type PushPlatform = z.infer<typeof PushPlatform>;

/**
 * This device can receive push notifications (the doctor allowed them after their first win). `token` is the push
 * service's address for this install. Registering the same token again only refreshes it; a token registered by
 * another doctor moves to the caller (one app install, one doctor at a time).
 */
export const RegisterPushDeviceBody = z.object({ platform: PushPlatform, token: z.string().min(8).max(512) }).strict();
export type RegisterPushDeviceBody = z.infer<typeof RegisterPushDeviceBody>;

export const PushDevice = z.object({ id: z.uuid(), platform: PushPlatform, registeredAt: z.iso.datetime(), lastSeenAt: z.iso.datetime() });
export const PushDeviceResponse = z.object({ device: PushDevice });
export type PushDeviceResponse = z.infer<typeof PushDeviceResponse>;

export const messagingRoutes = {
  registerPushDevice: route({ method: 'POST', path: '/v1/messaging/devices', body: RegisterPushDeviceBody, response: PushDeviceResponse, auth: true }),
} as const;
