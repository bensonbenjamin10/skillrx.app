/** Port: refresh-token families. Implemented by sessions.repository.ts. Tokens arrive here only as hashes. */
export interface Sessions {
  issue(doctorId: string, familyId: string, tokenHash: string, expiresAt: Date): Promise<void>;
  /**
   * Spends a token, atomically. `rotated`: it was live, and is now spent. `reused`: it was already spent (when, so
   * the caller can tell a race from theft). `invalid`: unknown, expired or revoked.
   */
  spend(tokenHash: string, now: Date): Promise<SpendResult>;
  revokeFamily(familyId: string, now: Date): Promise<void>;
  /** Sign-out: revokes the family this token belongs to. Unknown tokens are ignored. */
  revokeFamilyOf(tokenHash: string, now: Date): Promise<void>;
}
export type SpendResult =
  | { kind: 'rotated'; doctorId: string; familyId: string }
  | { kind: 'reused'; familyId: string; rotatedAt: Date }
  | { kind: 'invalid' };
export const SESSIONS = Symbol('SESSIONS');
