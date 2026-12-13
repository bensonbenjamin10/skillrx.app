/**
 * Port: a context removes what it holds about one doctor (account deletion, LEDGER R1-43, ADR-0019). Identity owns
 * the request and the day; every other context that keeps rows by doctor id implements this once, in its own
 * repository, and exports it from its index. Nest has no multi-providers, so the composition root (`app.module.ts`)
 * binds the list `DOCTOR_ERASERS` with one factory, and identity never imports a context.
 *
 * What an eraser leaves is a decision, written down table by table in `test/erasure.integration.test.ts`: the record
 * of money taken (billing), and an admin's own acts (content, the admin connector's calls).
 */
export interface DoctorEraser {
  /** The context's name, for the log. */
  readonly context: string;
  /**
   * Deletes every row this context holds about the doctor that is not kept on purpose, in one transaction. Safe to
   * run again, and for an id that holds nothing: the deletion runs it twice, the second time after the doctor's last
   * access token has run out. Returns how many rows it deleted itself (not those the database removes with them): a
   * number above zero on the second run says a late write happened. Takes the context's own per-doctor locks, so a
   * write from a token that still lives waits for it.
   */
  erase(doctorId: string): Promise<number>;
}

/** `readonly DoctorEraser[]`: one per context that keeps rows by doctor id. */
export const DOCTOR_ERASERS = Symbol('DOCTOR_ERASERS');
