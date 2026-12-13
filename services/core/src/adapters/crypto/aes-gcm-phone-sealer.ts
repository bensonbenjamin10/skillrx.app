import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import type { PhoneSealer } from '../../modules/engagement';

const AAD = Buffer.from('skillrx-waitlist-v1');
const PREFIX = 'v1.';
const IV = 12;
const TAG = 16;

/**
 * The waitlist's numbers at rest (ADR-0022): AES-256-GCM with a random 12-byte nonce per number, and HMAC-SHA-256 for
 * the hash a number is found by. Both keys are derived from the one WAITLIST_KEY (HKDF-SHA-256, a label each), so a
 * hash never reveals anything about the encryption key. The number's hash is the cipher's associated data, so a
 * sealed value only opens under its own row's hash. A sealed value is `v1.` + base64url(nonce | tag | ciphertext).
 */
export class AesGcmPhoneSealer implements PhoneSealer {
  private readonly findKey: Buffer;
  private readonly sealKey: Buffer;

  constructor(secretBase64: string) {
    const secret = Buffer.from(secretBase64, 'base64');
    if (secret.length !== 32) throw new Error('WAITLIST_KEY must be 32 bytes');
    this.findKey = Buffer.from(hkdfSync('sha256', secret, Buffer.alloc(0), 'skillrx waitlist find', 32));
    this.sealKey = Buffer.from(hkdfSync('sha256', secret, Buffer.alloc(0), 'skillrx waitlist seal', 32));
  }

  find(phone: string): string {
    return createHmac('sha256', this.findKey).update(phone).digest('hex');
  }

  seal(phone: string): string {
    const iv = randomBytes(IV);
    const cipher = createCipheriv('aes-256-gcm', this.sealKey, iv);
    cipher.setAAD(Buffer.concat([AAD, Buffer.from(this.find(phone))]));
    const body = Buffer.concat([cipher.update(phone, 'utf8'), cipher.final()]);
    return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
  }

  open(sealed: string, phoneKey: string): string | null {
    if (!sealed.startsWith(PREFIX)) return null;
    const raw = Buffer.from(sealed.slice(PREFIX.length), 'base64url');
    if (raw.length <= IV + TAG) return null;
    try {
      const decipher = createDecipheriv('aes-256-gcm', this.sealKey, raw.subarray(0, IV));
      decipher.setAAD(Buffer.concat([AAD, Buffer.from(phoneKey)]));
      decipher.setAuthTag(raw.subarray(IV, IV + TAG));
      return Buffer.concat([decipher.update(raw.subarray(IV + TAG)), decipher.final()]).toString('utf8');
    } catch {
      return null;
    }
  }
}
