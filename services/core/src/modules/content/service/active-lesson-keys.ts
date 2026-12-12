import { createPublicKey, type KeyObject } from 'node:crypto';

export type PublisherKeys = { ok: true; keys: ReadonlyMap<string, KeyObject> } | { ok: false; reason: 'unset' | 'invalid'; detail: string };

const KEY_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const B64 = /^[A-Za-z0-9+/]{43}=$/;
const MAX_PUBLISHER_KEYS = 8;
/** The SPKI DER prefix of an Ed25519 public key (RFC 8410): what turns 32 raw bytes into a key. */
const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

/**
 * `ACTIVE_LESSON_PUBLISHER_KEYS`: a JSON object of keyId → the raw 32-byte Ed25519 public key in base64 (Alpha's format,
 * e.g. `{"solvico-2026-11":"9pQg…"}`). Public keys only. Absent or invalid: no package is accepted, never an unsigned
 * fallback. Never throws.
 */
export function parsePublisherKeys(raw: string | undefined): PublisherKeys {
  if (raw === undefined || raw.trim() === '') return { ok: false, reason: 'unset', detail: 'not set' };
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'invalid', detail: 'not JSON (expected {"<keyId>":"<base64 32-byte Ed25519 public key>"})' };
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return { ok: false, reason: 'invalid', detail: 'not a JSON object of keyId → public key' };
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0 || entries.length > MAX_PUBLISHER_KEYS) return { ok: false, reason: 'invalid', detail: `1 to ${MAX_PUBLISHER_KEYS} keys` };
  const keys = new Map<string, KeyObject>();
  for (const [keyId, key] of entries) {
    if (!KEY_ID.test(keyId)) return { ok: false, reason: 'invalid', detail: 'a key id is not of the form solvico-2026-11' };
    if (typeof key !== 'string' || !B64.test(key)) return { ok: false, reason: 'invalid', detail: `key "${keyId}" is not a base64 32-byte Ed25519 public key` };
    try {
      keys.set(keyId, createPublicKey({ key: Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(key, 'base64')]), format: 'der', type: 'spki' }));
    } catch {
      return { ok: false, reason: 'invalid', detail: `key "${keyId}" is not an Ed25519 public key` };
    }
  }
  return { ok: true, keys };
}
