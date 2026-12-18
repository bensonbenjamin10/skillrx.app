import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { ListenVoice } from './listen';
import { route } from './route';

/**
 * Where listening stopped in a note (R1-25 P5; server plan §6, v2 L6): the section and the sentence of the Listen
 * script (content's `ListenManifest` ids), per doctor per note, so "Resume listening from <section>" works on any
 * device. Voice choice and speed stay on the device, like the reader theme.
 */

/** A section id of the script: its level-1 heading's block id, '' for the note's opening. */
export const ListenSectionId = z.string().max(64);
/** A sentence id of the script: `<block>[#<part>][@<cell>]:<n>`, or a line's `<block>:L<n>`. */
export const ListenSentenceId = z.string().min(1).max(160);

/**
 * Save where listening is. Sent on pause, stop, every section end, app background and about every 30 s. `at`: when the
 * device was there; `sentAt`: the device's clock as it sends. As with reading positions, the server puts `at` on its own
 * clock and an older save changes nothing. The ids must be the live note's (checked against its script); the save is
 * charged and gated by the meter like a reading position (402 `METER_LIMIT` past the stop, with listening's stop rule)
 * and moves the furthest block reached by the same reach clock.
 *
 * `finished: true` is sent with the last sentence of the doctor's script. It is kept (`finishedAt`) only when the
 * sentence really is the last one the doctor hears and the server's reach got to its block; otherwise the place is
 * saved without it. Once kept, it stays for that version: later saves without `finished` (the stop or background save
 * after the end, a section replayed) keep it; a save in a newer version drops it. Proof of reading for Finish topic: a
 * listen place finished in the live version, or one on the last sentence that the reach clock lets reach by the time
 * Finish is tapped (a doctor listening faster than reach may move need not resend anything: Finish checks again).
 * 404 `NOT_FOUND` "not ready" while the live version's script is being built: send it again later.
 */
export const PutListenPlaceBody = z
  .object({
    sectionId: ListenSectionId,
    sentenceId: ListenSentenceId,
    voice: ListenVoice,
    at: z.iso.datetime(),
    sentAt: z.iso.datetime(),
    finished: z.boolean().optional(),
  })
  .strict();
export type PutListenPlaceBody = z.infer<typeof PutListenPlaceBody>;

/** A listen place as stored (the newest any device sent). `finishedAt`: when the server accepted the end; null before. */
export const ListenPlace = z.object({
  version: z.number().int().positive(),
  sectionId: ListenSectionId,
  sentenceId: ListenSentenceId,
  voice: ListenVoice,
  at: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
});
export type ListenPlace = z.infer<typeof ListenPlace>;

export const ListenPlaceResponse = z.object({ place: ListenPlace, furthestBlockId: ContentId.nullable() });
export type ListenPlaceResponse = z.infer<typeof ListenPlaceResponse>;

/**
 * "Resume listening from <section>" (E1), on the note's state: the stored place in the live note, with its section's
 * title. Null when the doctor never listened, finished listening on the last sentence, or the section left the note. A sentence a later
 * version removed falls back to its section's first sentence (`sentenceId` null only for a section with nothing said).
 */
export const ListeningResume = z.object({
  sectionId: ListenSectionId,
  sectionTitle: z.string(),
  sentenceId: ListenSentenceId.nullable(),
  voice: ListenVoice,
  at: z.iso.datetime(),
});
export type ListeningResume = z.infer<typeof ListeningResume>;

export const listenPlaceRoute = route({
  method: 'PUT',
  path: '/v1/learning/topics/:slug/listen-place',
  params: z.object({ slug: Slug }).strict(),
  body: PutListenPlaceBody,
  response: ListenPlaceResponse,
  auth: true,
});
