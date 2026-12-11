/** Port: refresh-token families. Implemented by sessions.repository.ts. Tokens arrive here only as hashes. */
export interface Sessions {
  /** Starts a new family (a sign-in) with its first token. */
  issue(doctorId: string, familyId: string, tokenHash: string, expiresAt: Date): Promise<void>;
  /**
   * Spends a token and issues the next in its family, in one transaction that holds the family's lock, so a
   * concurrent revocation either happens first (and nothing is issued) or after (and catches the new token).
   */
  rotate(tokenHash: string, next: { hash: string; expiresAt: Date }, now: Date): Promise<RotateResult>;
  /** The token that replaced a spent one, if it is still unspent and its family is live (a lost response's retry). */
  liveSuccessor(successorHash: string, now: Date): Promise<{ doctorId: string; expiresAt: Date } | null>;
  /** Revokes a family, under the same family lock. */
  revokeFamily(familyId: string, now: Date): Promise<void>;
  /**
   * Sign-out: revokes the family this token belongs to, and returns its doctor (also when the family was already
   * revoked or expired: holding the token proves whose it was). Unknown tokens are ignored: null.
   */
  revokeFamilyOf(tokenHash: string, now: Date): Promise<string | null>;
}
export type RotateResult =
  | { kind: 'rotated'; doctorId: string; familyId: string }
  /** Already spent: `rotatedAt` lets the caller tell an app racing itself from a stolen token. */
  | { kind: 'reused'; familyId: string; rotatedAt: Date }
  /** Unknown, expired or revoked. */
  | { kind: 'invalid' };
export const SESSIONS = Symbol('SESSIONS');
