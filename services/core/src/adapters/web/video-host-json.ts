import { VideoHostFailure } from '../../modules/content';

/** Fetch with a timeout, mapping network failure and host status to VideoHostFailure; the JSON body on success. */
export async function hostJson(fetchImpl: typeof fetch, url: string, init: RequestInit, timeoutMs = 10_000): Promise<unknown> {
  let res: Response;
  try {
    res = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch (e) {
    throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', (e as Error).name === 'TimeoutError' ? 'the video host timed out' : 'the video host could not be reached');
  }
  if (res.status === 404) throw new VideoHostFailure('VIDEO_NOT_FOUND', 'the video host has no such video');
  if (res.status === 401 || res.status === 403) throw new VideoHostFailure('VIDEO_HOST_REJECTED', `the video host refused our key (${res.status})`);
  if (!res.ok) throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', `the video host answered ${res.status}`);
  try {
    return await res.json();
  } catch {
    throw new VideoHostFailure('VIDEO_HOST_UNAVAILABLE', 'the video host sent an answer we could not read');
  }
}
