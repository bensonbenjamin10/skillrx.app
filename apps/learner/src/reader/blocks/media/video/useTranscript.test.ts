import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../../session/context', () => ({ useSession: () => ({}) }));
vi.mock('../../../../states/failure', () => ({ isNetworkError: () => false }));

const { transcriptTap } = await import('./useTranscript');

describe('the transcript button', () => {
  it('opens by asking, closes when open or opening, and asks again after a failure', () => {
    expect(transcriptTap({ status: 'closed' }, undefined)).toEqual({ next: { status: 'loading' }, fetch: true });
    expect(transcriptTap({ status: 'loading' }, undefined)).toEqual({ next: { status: 'closed' }, fetch: false });
    expect(transcriptTap({ status: 'open', text: 'x' }, 'x')).toEqual({ next: { status: 'closed' }, fetch: false });
    expect(transcriptTap({ status: 'failed', offline: false }, undefined)).toEqual({ next: { status: 'loading' }, fetch: true });
  });
  it('opens a transcript read before at once, offline too', () => {
    expect(transcriptTap({ status: 'closed' }, 'kept')).toEqual({ next: { status: 'open', text: 'kept' }, fetch: false });
  });
});
