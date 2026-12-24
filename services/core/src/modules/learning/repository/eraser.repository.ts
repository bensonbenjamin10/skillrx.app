import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import {
  attempts,
  cardAngles,
  cardReports,
  cards,
  completions,
  highlightBatches,
  highlights,
  inkChanges,
  inkItems,
  inkRevs,
  inkStrokes,
  lessonRuns,
  positions,
  recallAnswers,
  recallChecks,
  recallSessionNotes,
  recallSessions,
  rxAsks,
  savedItems,
  savedLabels,
  sectionNotes,
  listenPlaces,
  noteReports,
  watchLater,
  watchLaterSpent,
} from '@skillrx/db/schema/learning';
import { eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';
import { REPORT_LOCK } from './card-reports.repository';
import { HIGHLIGHT_LOCK } from './highlights.repository';
import { INK_LOCK } from './ink.repository';
import { NOTES_LOCK } from './section-notes.repository';
import { ASK_LOCK } from './rx-asks.repository';
import { SAVED_LOCK } from './saved.repository';
import { WATCH_LATER_LOCK } from './watch-later.repository';

/**
 * Account deletion (platform/erasure.ts): everything the doctor did while learning. Places, lesson runs, answers and
 * finished topics; cards, recall sessions with their answers, checks, angles and notes; what they asked Rx, with
 * Rx's answers and their reports of an answer; the cards and the errors in notes they reported (the words are their own); what they
 * saved and their labels (items first: an item points at its label); their highlights and the calls that kept them;
 * their handwriting (R1-24b): strokes, the changes that made and erased them, and the note counters; their typed notes
 * (R1-24c); where they stopped listening (R1-25 P5); their Watch later and the add ids it keeps (R1-25 P6).
 * Learning keeps nothing about a doctor who is gone; `rx_openers` holds no doctor, nor does
 * `rx_demo_counts` (the website demo's visitors have no account).
 *
 * Under learning's seven per-doctor locks, always in this order, so that a save, a report, an ask or a highlight from
 * a phone whose token still has minutes to live waits for the erasure and cannot deadlock with it (PR 72 review, L3). What such a
 * write then adds is removed by the deletion's second pass.
 */
const LOCKS = [REPORT_LOCK, ASK_LOCK, SAVED_LOCK, HIGHLIGHT_LOCK, INK_LOCK, NOTES_LOCK, WATCH_LATER_LOCK] as const;
const TABLES = [
  recallAnswers,
  recallChecks,
  recallSessionNotes,
  cardAngles,
  cardReports,
  noteReports,
  recallSessions,
  cards,
  attempts,
  completions,
  lessonRuns,
  positions,
  rxAsks,
  savedItems,
  savedLabels,
  highlights,
  highlightBatches,
  inkItems,
  inkStrokes,
  inkChanges,
  inkRevs,
  sectionNotes,
  listenPlaces,
  watchLater,
  watchLaterSpent,
] as const;

@Injectable()
export class LearningEraser implements DoctorEraser {
  readonly context = 'learning';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      for (const lock of LOCKS) await tx.execute(sql`select pg_advisory_xact_lock(${lock}, hashtext(${doctorId}))`);
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      return gone;
    });
  }
}
