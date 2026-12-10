import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';
import { fastifyOptions } from './http';

describe('fastifyOptions', () => {
  it('takes the client IP from the hop Railway adds, not from a header the client wrote', async () => {
    const app = Fastify(fastifyOptions({ TRUST_PROXY_HOPS: 1 }));
    app.get('/ip', async (req) => ({ ip: req.ip }));
    // The client sends "6.6.6.6"; Railway's edge appends the real address 203.0.113.9.
    const res = await app.inject({ method: 'GET', url: '/ip', headers: { 'x-forwarded-for': '6.6.6.6, 203.0.113.9' }, remoteAddress: '10.0.0.1' });
    expect(res.json()).toEqual({ ip: '203.0.113.9' });
    await app.close();
  });
});

describe('fastifyOptions with no proxy', () => {
  it('ignores X-Forwarded-For entirely', async () => {
    const app = Fastify(fastifyOptions({ TRUST_PROXY_HOPS: 0 }));
    app.get('/ip', async (req) => ({ ip: req.ip }));
    const res = await app.inject({ method: 'GET', url: '/ip', headers: { 'x-forwarded-for': '6.6.6.6' }, remoteAddress: '10.0.0.1' });
    expect(res.json()).toEqual({ ip: '10.0.0.1' });
    await app.close();
  });
});
