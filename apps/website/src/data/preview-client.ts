import type { PublicPathPreview, PublicPreviewParams } from '@skillrx/contracts';
import { previewPath } from './plan-view';

const TIMEOUT_MS = 8_000;

/**
 * The browser's one adapter (ADR-0020 §2): a choice to the site's own /plan-preview route, never to the API. The
 * site's server has already checked the answer against the contract, so the browser checks only its shape, and the
 * contracts (and zod) stay out of the page's script.
 */
export async function loadPreview(params: PublicPreviewParams, signal: AbortSignal, fetchImpl: typeof fetch = fetch): Promise<PublicPathPreview> {
  // One controller for both the caller's cancel and the timeout (AbortSignal.any is too new for older Safari).
  const ctrl = new AbortController();
  const cancel = () => ctrl.abort();
  signal.addEventListener('abort', cancel);
  const timer = setTimeout(cancel, TIMEOUT_MS);
  let body: unknown;
  try {
    const res = await fetchImpl(previewPath(params), { signal: ctrl.signal });
    if (!res.ok) throw new Error(`preview ${res.status}`);
    body = await res.json();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
  if (!body || typeof body !== 'object' || typeof (body as PublicPathPreview).headline !== 'string' || !(body as PublicPathPreview).options)
    throw new Error('preview shape');
  return body as PublicPathPreview;
}
