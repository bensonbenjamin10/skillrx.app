import type { Provider } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { ENV, type Env } from '../config/env';
import { PUSH, WHATSAPP, type PushPort, type WhatsAppPort } from '../modules/messaging';
import { log } from '../platform/log';
import { ExpoPushAdapter } from './expo/expo-push.adapter';
import { TwilioWhatsAppAdapter } from './twilio/twilio-whatsapp.adapter';

/** Expo push needs no key (an access token only with enhanced push security on). */
export const pushFor = (env: Env): PushPort => new ExpoPushAdapter(env.EXPO_ACCESS_TOKEN ?? null);

/**
 * Twilio WhatsApp when the account, the sender and the reminder template are all set; otherwise null: WhatsApp
 * reminders are skipped with WHATSAPP_NOT_CONFIGURED, and boot never fails for it. With PUBLIC_API_URL set, each
 * message asks Twilio to post its delivery status to this API (messaging's status webhook), and replies to the sender
 * (STOP, START) are believed at <PUBLIC_API_URL>/v1/messaging/whatsapp/inbound, which must be the sender's webhook in Twilio.
 */
export function whatsappFor(env: Env): WhatsAppPort | null {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_WHATSAPP_FROM: from, TWILIO_REMINDER_CONTENT_SID: contentSid } = env;
  if (sid && token && from && contentSid) {
    const base = env.PUBLIC_API_URL?.replace(/\/+$/, '');
    const urls = base ? { statusCallback: `${base}${routes.messaging.whatsappStatus.path}`, inboundUrl: `${base}${routes.messaging.whatsappInbound.path}` } : {};
    return new TwilioWhatsAppAdapter({ accountSid: sid, authToken: token, from, contentSid, ...urls });
  }
  if (env.REMINDERS_ENABLED)
    log.warn('WHATSAPP_NOT_CONFIGURED', 'WhatsApp reminders are skipped: set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM and TWILIO_REMINDER_CONTENT_SID');
  return null;
}

export const pushProvider: Provider = { provide: PUSH, inject: [ENV], useFactory: pushFor };
export const whatsappProvider: Provider = { provide: WHATSAPP, inject: [ENV], useFactory: whatsappFor };
