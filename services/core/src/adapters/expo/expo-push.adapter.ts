import type { PushMessage, PushPort, PushReceipt, PushTicket } from '../../modules/messaging';
import { log } from '../../platform/log';

/**
 * Expo push over its HTTP API (fetch, no SDK): https://docs.expo.dev/push-notifications/sending-notifications/
 * At most 100 messages per request; one ticket per message, in order. Errors per message come in the ticket
 * (`details.error`); errors for the whole request come as `errors` with a 4xx/5xx status.
 */
const URL_SEND = 'https://exp.host/--/api/v2/push/send';
const URL_RECEIPTS = 'https://exp.host/--/api/v2/push/getReceipts';
/** Expo's limit per request. */
export const EXPO_BATCH = 100;
/** Expo's limit of ticket ids per receipts request. */
export const EXPO_RECEIPT_BATCH = 1000;
const TIMEOUT_MS = 10_000;

interface ExpoTicket {
  status: 'ok' | 'error';
  id?: string;
  message?: string;
  details?: { error?: string };
}

/** A ticket's error, as our typed code. */
function codeOf(error: string | undefined): Extract<PushTicket, { ok: false }>['code'] {
  if (error === 'DeviceNotRegistered') return 'DEVICE_NOT_REGISTERED';
  if (error === 'MessageRateExceeded') return 'PUSH_RATE_LIMITED';
  // MessageTooBig, InvalidCredentials, MismatchSenderId: our message or our project's setup; retrying will not help.
  return 'PUSH_REFUSED';
}

export class ExpoPushAdapter implements PushPort {
  constructor(
    /** Expo access token, needed only when the project turned on enhanced push security. */
    private readonly accessToken: string | null = null,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async send(messages: readonly PushMessage[]): Promise<PushTicket[]> {
    const out: PushTicket[] = [];
    for (let i = 0; i < messages.length; i += EXPO_BATCH) out.push(...(await this.batch(messages.slice(i, i + EXPO_BATCH))));
    return out;
  }

  private async batch(messages: readonly PushMessage[]): Promise<PushTicket[]> {
    const all = (code: Extract<PushTicket, { ok: false }>['code']): PushTicket[] => messages.map(() => ({ ok: false, code }));
    try {
      const res = await this.fetchImpl(URL_SEND, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          ...(this.accessToken ? { authorization: `Bearer ${this.accessToken}` } : {}),
        },
        body: JSON.stringify(messages.map((m) => ({ ...m, sound: 'default', priority: 'high' }))),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = (await res.json().catch(() => ({}))) as { data?: ExpoTicket[]; errors?: Array<{ code?: string }> };
      if (res.status === 429) {
        log.warn('EXPO_PUSH_RATE_LIMITED', 'expo push refused the batch: too many requests', { messages: messages.length });
        return all('PUSH_RATE_LIMITED');
      }
      if (!res.ok || !Array.isArray(body.data) || body.data.length !== messages.length) {
        log.warn('EXPO_PUSH_FAILED', 'expo push refused the batch', { status: res.status, expoCode: body.errors?.[0]?.code ?? null, messages: messages.length });
        return all(res.status >= 500 || res.ok ? 'PUSH_UNAVAILABLE' : 'PUSH_REFUSED');
      }
      return body.data.map((t): PushTicket => (t.status === 'ok' ? (typeof t.id === 'string' ? { ok: true, id: t.id } : { ok: true }) : { ok: false, code: codeOf(t.details?.error) }));
    } catch (e) {
      // Never log the raw error (it can carry the URL); its name is enough.
      log.warn('EXPO_PUSH_UNREACHABLE', 'expo push unreachable', { error: e instanceof Error ? e.name : 'unknown' });
      return all('PUSH_UNAVAILABLE');
    }
  }

  async receipts(ids: readonly string[]): Promise<Map<string, PushReceipt>> {
    const out = new Map<string, PushReceipt>();
    for (let i = 0; i < ids.length; i += EXPO_RECEIPT_BATCH) {
      const part = ids.slice(i, i + EXPO_RECEIPT_BATCH);
      try {
        const res = await this.fetchImpl(URL_RECEIPTS, {
          method: 'POST',
          headers: { accept: 'application/json', 'content-type': 'application/json', ...(this.accessToken ? { authorization: `Bearer ${this.accessToken}` } : {}) },
          body: JSON.stringify({ ids: part }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        const body = (await res.json().catch(() => ({}))) as { data?: Record<string, ExpoTicket> };
        if (!res.ok || !body.data || typeof body.data !== 'object') {
          log.warn('EXPO_RECEIPTS_FAILED', 'expo push receipts refused', { status: res.status, ids: part.length });
          continue;
        }
        for (const id of part) {
          const r = body.data[id];
          if (r?.status === 'ok') out.set(id, { ok: true });
          else if (r?.status === 'error') out.set(id, { ok: false, code: codeOf(r.details?.error) });
        }
      } catch (e) {
        log.warn('EXPO_RECEIPTS_UNREACHABLE', 'expo push receipts unreachable', { error: e instanceof Error ? e.name : 'unknown' });
      }
    }
    return out;
  }
}
