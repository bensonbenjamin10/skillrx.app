import { z } from 'zod';

/** OAuth 2.1 wire shapes for the connector (RFC 7591 registration, the authorize query, the token request). */
export const RegisterRequest = z.object({
  redirect_uris: z.array(z.string().max(500)).min(1).max(5),
  client_name: z.string().max(100).optional(),
  token_endpoint_auth_method: z.literal('none').optional(),
});
export type RegisterRequest = z.infer<typeof RegisterRequest>;

export const AuthorizeQuery = z.object({
  response_type: z.literal('code'),
  client_id: z.string().min(1).max(100),
  redirect_uri: z.string().min(1).max(500),
  code_challenge: z.string().regex(/^[A-Za-z0-9_-]{43,128}$/, 'a S256 code challenge'),
  code_challenge_method: z.literal('S256'),
  state: z.string().max(1000).optional(),
  resource: z.string().max(500).optional(),
  scope: z.string().max(200).optional(),
});
export type AuthorizeQuery = z.infer<typeof AuthorizeQuery>;

export const TokenRequest = z.discriminatedUnion('grant_type', [
  z.object({
    grant_type: z.literal('authorization_code'),
    code: z.string().min(20).max(200),
    redirect_uri: z.string().min(1).max(500),
    client_id: z.string().min(1).max(100),
    code_verifier: z.string().min(43).max(128),
    resource: z.string().max(500).optional(),
  }),
  z.object({
    grant_type: z.literal('refresh_token'),
    refresh_token: z.string().min(20).max(200),
    client_id: z.string().min(1).max(100).optional(),
    resource: z.string().max(500).optional(),
  }),
]);
export type TokenRequest = z.infer<typeof TokenRequest>;
