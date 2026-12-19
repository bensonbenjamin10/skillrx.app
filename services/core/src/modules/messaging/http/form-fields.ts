/** Twilio posts `application/x-www-form-urlencoded`; the body arrives parsed, or as its text. */
export function formFields(body: unknown): unknown {
  if (typeof body === 'string' || Buffer.isBuffer(body)) return Object.fromEntries(new URLSearchParams(body.toString()));
  return body ?? {};
}
