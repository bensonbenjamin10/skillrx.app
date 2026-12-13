import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { codeChecks, codeSends, doctors, erasures, refreshTokens } from '@skillrx/db/schema/identity';
import { and, asc, desc, eq, gte, inArray, lte, ne, notInArray, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { Begin, Erasure, Erasures, Kept, NewErasure } from './erasures';
import { FAMILY_LOCK } from './sessions.repository';

/**
 * The deletion tick's advisory lock. Namespaces in use: identity 1001–1004 (sends, checks, refresh families) and
 * 1401 (this); billing 1101–1102; content 1201; engagement 1301; learning 2101, 2201, 2301.
 */
const TICK_LOCK = [1401, 1] as const;
/**
 * Limits on the lock's own connection, as the reminders tick sets them (engagement's reminders.repository.ts). They
 * do not reach the erasers, which run on other connections: a tick that outlives the idle limit loses its lock and
 * fails, and the next one goes on (every step is safe to run again).
 */
const LOCK_STATEMENT_TIMEOUT = '20s';
const LOCK_IDLE_TIMEOUT = '300s';
/** Doctor ids per `openAmong` query. */
const CHUNK = 5000;

const columns = {
  doctorId: erasures.doctorId,
  requestId: erasures.requestId,
  requestedAt: erasures.requestedAt,
  dueOn: erasures.dueOn,
  eraseAfter: erasures.eraseAfter,
  state: erasures.state,
  erasingSince: erasures.erasingSince,
  requestedBy: erasures.requestedBy,
  finishedAt: erasures.finishedAt,
};
const asErasure = (r: { [K in keyof Erasure]: K extends 'state' | 'requestedBy' ? string : Erasure[K] }): Erasure => ({ ...r, state: r.state as Erasure['state'], requestedBy: r.requestedBy as Erasure['requestedBy'] });

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
/** Takes the lock of every refresh family of the doctor, in one order, as a refresh and a sign-out take one. */
async function lockFamilies(tx: Tx, doctorId: string): Promise<void> {
  const families = await tx.selectDistinct({ familyId: refreshTokens.familyId }).from(refreshTokens).where(eq(refreshTokens.doctorId, doctorId)).orderBy(asc(refreshTokens.familyId));
  for (const f of families) await tx.execute(sql`select pg_advisory_xact_lock(${FAMILY_LOCK}, hashtext(${f.familyId}))`);
}

@Injectable()
export class DrizzleErasures implements Erasures {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async find(doctorId: string): Promise<Erasure | null> {
    const [r] = await this.handle.db.select(columns).from(erasures).where(eq(erasures.doctorId, doctorId)).limit(1);
    return r ? asErasure(r) : null;
  }

  async openAmong(doctorIds: readonly string[]): Promise<Set<string>> {
    const out = new Set<string>();
    for (let i = 0; i < doctorIds.length; i += CHUNK) {
      const rows = await this.handle.db
        .select({ doctorId: erasures.doctorId })
        .from(erasures)
        .where(and(inArray(erasures.doctorId, doctorIds.slice(i, i + CHUNK)), ne(erasures.state, 'finished')));
      for (const r of rows) out.add(r.doctorId);
    }
    return out;
  }

  request(e: NewErasure): Promise<{ erasure: Erasure; created: boolean } | null> {
    return this.handle.db.transaction(async (tx) => {
      // The doctor's row is held against `begin`'s delete: a request cannot be recorded for a row that is going. A
      // share lock, not `for update`: a refresh in flight holds its family's lock and then needs a key share on this
      // row for its next token, and would deadlock with the family locks taken below (PR 73 review, M1).
      const [doctor] = await tx.select({ id: doctors.id }).from(doctors).where(eq(doctors.id, e.doctorId)).for('share');
      const made = doctor ? await tx.insert(erasures).values(e).onConflictDoNothing().returning(columns) : [];
      if (made[0]) {
        // Under every family's lock, so a refresh in flight has ended and its next token is deleted with the rest.
        await lockFamilies(tx, e.doctorId);
        await tx.delete(refreshTokens).where(eq(refreshTokens.doctorId, e.doctorId));
        return { erasure: asErasure(made[0]), created: true };
      }
      const [standing] = await tx.select(columns).from(erasures).where(eq(erasures.doctorId, e.doctorId)).limit(1);
      return standing ? { erasure: asErasure(standing), created: false } : null;
    });
  }

  async keep(doctorId: string, only?: 'admin'): Promise<Kept> {
    // One statement: it waits for a `begin` that holds the row, then sees the row as that left it.
    const gone = await this.handle.db
      .delete(erasures)
      .where(and(eq(erasures.doctorId, doctorId), eq(erasures.state, 'pending'), only ? eq(erasures.requestedBy, only) : undefined))
      .returning({ doctorId: erasures.doctorId });
    if (gone.length) return 'kept';
    const standing = await this.find(doctorId);
    return !standing ? 'none' : standing.state === 'pending' ? 'theirs' : 'gone';
  }

  async due(now: Date, limit: number, except: readonly string[] = []): Promise<Erasure[]> {
    const rows = await this.handle.db
      .select(columns)
      .from(erasures)
      .where(and(eq(erasures.state, 'pending'), lte(erasures.eraseAfter, now), except.length ? notInArray(erasures.doctorId, [...except]) : undefined))
      .orderBy(asc(erasures.eraseAfter))
      .limit(limit);
    return rows.map(asErasure);
  }

  begin(doctorId: string, now: Date, duties: (phoneE164: string) => boolean): Promise<Begin> {
    return this.handle.db.transaction(async (tx): Promise<Begin> => {
      const [request] = await tx.select({ state: erasures.state, eraseAfter: erasures.eraseAfter }).from(erasures).where(eq(erasures.doctorId, doctorId)).for('update');
      if (!request || request.state !== 'pending' || request.eraseAfter > now) return 'not_due';
      // The family locks come before the doctor's row, the order a refresh takes them in (its family, then a key share
      // on the doctor for its next token): a refresh in flight ends first, and one that comes later finds no token.
      await lockFamilies(tx, doctorId);
      const [doctor] = await tx.select({ phone: doctors.phoneE164 }).from(doctors).where(eq(doctors.id, doctorId)).for('update');
      if (doctor && duties(doctor.phone)) return 'held';
      await tx.update(erasures).set({ state: 'erasing', erasingSince: now }).where(eq(erasures.doctorId, doctorId));
      if (!doctor) return 'begun';
      await tx.delete(codeSends).where(eq(codeSends.phoneE164, doctor.phone));
      await tx.delete(codeChecks).where(eq(codeChecks.phoneE164, doctor.phone));
      await tx.delete(doctors).where(eq(doctors.id, doctorId));
      return 'begun';
    });
  }

  async awaitingSecondPass(before: Date, limit: number): Promise<Erasure[]> {
    const rows = await this.handle.db.select(columns).from(erasures).where(and(eq(erasures.state, 'erasing'), lte(erasures.erasingSince, before))).orderBy(asc(erasures.erasingSince)).limit(limit);
    return rows.map(asErasure);
  }

  async finish(doctorId: string, now: Date): Promise<void> {
    await this.handle.db.update(erasures).set({ state: 'finished', finishedAt: now }).where(and(eq(erasures.doctorId, doctorId), eq(erasures.state, 'erasing')));
  }

  async list(finishedSince: Date, limit: number): Promise<Erasure[]> {
    const rows = await this.handle.db
      .select(columns)
      .from(erasures)
      .where(or(ne(erasures.state, 'finished'), gte(erasures.finishedAt, finishedSince)))
      // Open requests by their date; a finished one has no date here and so comes after them, the latest first.
      .orderBy(sql`case when ${erasures.state} = 'finished' then null else ${erasures.eraseAfter} end asc nulls last`, desc(erasures.finishedAt))
      .limit(limit);
    return rows.map(asErasure);
  }

  async withTickLock(fn: () => Promise<void>): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      const [row] = (await tx.execute(sql`select pg_try_advisory_xact_lock(${TICK_LOCK[0]}, ${TICK_LOCK[1]}) as got`)) as unknown as [{ got: boolean }];
      if (!row?.got) return false;
      await tx.execute(sql.raw(`set local statement_timeout = '${LOCK_STATEMENT_TIMEOUT}'`));
      await tx.execute(sql.raw(`set local idle_in_transaction_session_timeout = '${LOCK_IDLE_TIMEOUT}'`));
      await fn();
      return true;
    });
  }
}
