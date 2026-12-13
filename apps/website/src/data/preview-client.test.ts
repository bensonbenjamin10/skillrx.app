import { afterEach, describe, expect, it, vi } from 'vitest';
import { PREVIEW } from './preview.fixture';
import { loadPreview } from './preview-client';

const choice = { segment: 'resident', specialtyId: 'general-medicine', residencyYear: '1', examId: '-', minutes: '30' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => vi.useRealTimers());

describe('loadPreview', () => {
  it("asks the site's own route, never the API", async () => {
    const f = vi.fn(async (_url: string) => json(PREVIEW));
    expect(await loadPreview(choice, new AbortController().signal, f as never)).toEqual(PREVIEW);
    expect(f.mock.calls[0]![0]).toBe('/plan-preview/resident/general-medicine/1/-/30');
  });
  it('fails on an error status or a body of the wrong shape', async () => {
    await expect(loadPreview(choice, new AbortController().signal, (async () => json({}, 502)) as never)).rejects.toThrow('502');
    await expect(loadPreview(choice, new AbortController().signal, (async () => json({ headline: 1 })) as never)).rejects.toThrow('shape');
  });
  const hang = ((_: unknown, init: RequestInit) =>
    new Promise((_r, reject) => init.signal!.addEventListener('abort', () => reject(new Error('aborted'))))) as never;
  it("stops when the caller cancels", async () => {
    const ctrl = new AbortController();
    const p = loadPreview(choice, ctrl.signal, hang);
    ctrl.abort();
    await expect(p).rejects.toThrow('aborted');
  });
  it('stops after 8 seconds', async () => {
    vi.useFakeTimers();
    const p = loadPreview(choice, new AbortController().signal, hang);
    const done = expect(p).rejects.toThrow('aborted');
    await vi.advanceTimersByTimeAsync(8_000);
    await done;
  });
});
