import { type ArgumentsHost, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AppError, ErrorFilter } from './errors';

/** A reply that keeps what the filter set on it, starting with the header a cacheable route sets before its handler runs. */
const failing = (exception: unknown) => {
  const sent = { status: 0, headers: { 'cache-control': 'public, max-age=300' } as Record<string, string>, body: undefined as unknown };
  const reply = {
    header: (name: string, value: string) => ((sent.headers[name] = value), reply),
    status: (code: number) => ((sent.status = code), reply),
    send: (body: unknown) => ((sent.body = body), reply),
  };
  new ErrorFilter().catch(exception, { switchToHttp: () => ({ getResponse: () => reply }) } as unknown as ArgumentsHost);
  return sent;
};

describe('ErrorFilter', () => {
  it('a failure is never cached, whatever the route said about itself before it failed', () => {
    for (const [exception, status] of [[new Error('boom'), 500], [new AppError('NOT_FOUND', 'Not there.'), 404], [new NotFoundException(), 404]] as const) {
      const sent = failing(exception);
      expect(sent.status).toBe(status);
      expect(sent.headers['cache-control']).toBe('no-store');
    }
  });

  it('an unexpected failure says nothing of its cause', () => {
    expect(failing(new Error('password=secret')).body).toMatchObject({ error: { code: 'INTERNAL', message: 'Something went wrong' } });
  });
});
