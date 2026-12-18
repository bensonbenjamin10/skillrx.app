import { z } from 'zod';
import { route } from './route';

/** The platforms a push token comes from. The web has no push service in release 1. */
export const PushPlatform = z.enum(['ios', 'android']);
export type PushPlatform = z.infer<typeof PushPlatform>;

/** An Expo push token, as `getExpoPushTokenAsync` returns it: `ExponentPushToken[…]` (or the newer `ExpoPushToken[…]`). */
export const ExpoPushToken = z.string().max(512).regex(/^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$/, 'an Expo push token');

/**
 * This device can receive push notifications (the doctor allowed them after their first win). `token` is the push
 * service's address for this install. Registering the same token again only refreshes it; a token registered by
 * another doctor moves to the caller (one app install, one doctor at a time).
 */
export const RegisterPushDeviceBody = z
  .object({ platform: PushPlatform, token: ExpoPushToken })
  .strict();
export type RegisterPushDeviceBody = z.infer<typeof RegisterPushDeviceBody>;

export const PushDevice = z.object({ id: z.uuid(), platform: PushPlatform, registeredAt: z.iso.datetime(), lastSeenAt: z.iso.datetime() });
export const PushDeviceResponse = z.object({ device: PushDevice });
export type PushDeviceResponse = z.infer<typeof PushDeviceResponse>;

/**
 * Twilio's delivery status for one WhatsApp message (R1-211 part 2): form fields (MessageSid, MessageStatus, ErrorCode,
 * AccountSid, ...) signed by X-Twilio-Signature. No doctor token; the adapter checks the signature. 204 when read.
 */
export const WhatsAppWebhookBody = z.record(z.string(), z.string());

export const messagingRoutes = {
  // Twilio's callbacks are about 1 KB: 16 KiB is plenty, and keeps an unsigned flood cheap.
  whatsappStatus: route({ method: 'POST', path: '/v1/messaging/whatsapp/status', body: WhatsAppWebhookBody, response: z.null(), bodyLimit: 16 * 1024 }),
  // A WhatsApp message a doctor sent to our sender (Twilio's incoming-message webhook, signed): STOP and START only.
  whatsappInbound: route({ method: 'POST', path: '/v1/messaging/whatsapp/inbound', body: WhatsAppWebhookBody, response: z.null(), bodyLimit: 16 * 1024 }),
  registerPushDevice: route({ method: 'POST', path: '/v1/messaging/devices', body: RegisterPushDeviceBody, response: PushDeviceResponse, auth: true }),
} as const;
