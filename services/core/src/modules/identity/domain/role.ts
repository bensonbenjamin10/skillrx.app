import type { Role } from '@skillrx/contracts';

/**
 * Who is an admin: a doctor whose phone is in ADMIN_PHONES. Decided from the phone on every request (never stored),
 * so taking a phone off the list demotes that doctor on their next call.
 */
export const roleOf = (phoneE164: string, adminPhones: readonly string[]): Role => (adminPhones.includes(phoneE164) ? 'admin' : 'doctor');
