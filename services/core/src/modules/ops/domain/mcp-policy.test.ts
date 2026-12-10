import { describe, expect, it } from 'vitest';
import { abilitiesFor, appOf, capabilitiesFor, redirectAllowed } from './mcp-policy';

describe('redirect allowlist', () => {
  it('accepts exactly the Claude and ChatGPT callbacks', () => {
    for (const u of [
      'https://claude.ai/api/mcp/auth_callback',
      'https://claude.com/api/mcp/auth_callback',
      'https://chatgpt.com/connector_platform_oauth_redirect',
      'https://chatgpt.com/connector/oauth/abc_DEF-123',
    ])
      expect(redirectAllowed(u, false)).toBe(true);
  });
  it('refuses near misses: another path, a query, a port, a fragment, userinfo, http, a look-alike host', () => {
    for (const u of [
      'https://claude.ai/api/mcp/auth_callback/x',
      'https://claude.ai/api/mcp/auth_callback?x=1',
      'https://claude.ai:444/api/mcp/auth_callback',
      'https://claude.ai/api/mcp/auth_callback#f',
      'https://u:p@claude.ai/api/mcp/auth_callback',
      'http://claude.ai/api/mcp/auth_callback',
      'https://claude.ai.evil.test/api/mcp/auth_callback',
      'https://chatgpt.com/g/some-custom-gpt/callback',
      'https://chatgpt.com/connector/oauth/../../x',
      'not a url',
    ])
      expect(redirectAllowed(u, false)).toBe(false);
  });
  it('allows http://localhost only outside production', () => {
    expect(redirectAllowed('http://localhost:6274/oauth/callback', false)).toBe(false);
    expect(redirectAllowed('http://localhost:6274/oauth/callback', true)).toBe(true);
    expect(redirectAllowed('https://localhost:6274/oauth/callback', true)).toBe(false);
  });
  it('names the app from its callback', () => {
    expect(appOf('https://claude.com/api/mcp/auth_callback')).toBe('claude');
    expect(appOf('https://chatgpt.com/connector/oauth/x')).toBe('chatgpt');
    expect(appOf('http://localhost:1/cb')).toBe('local');
  });
});

describe('capability map', () => {
  it('admins hold every capability; doctors and unknown accounts none', () => {
    expect(capabilitiesFor('admin')).toContain('content.write');
    expect(capabilitiesFor('doctor')).toEqual([]);
    expect(capabilitiesFor(null)).toEqual([]);
  });
  it('the consent page says when changes are switched off', () => {
    expect(abilitiesFor(false).join(' ')).toMatch(/switched off/);
    expect(abilitiesFor(true).join(' ')).toMatch(/confirm/);
  });
});
