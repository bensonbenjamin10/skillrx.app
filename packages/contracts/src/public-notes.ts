import { z } from 'zod';
import { Slug } from './content-blocks';

/**
 * Every live note by name, for the public website's list (ADR-0047): what SkillRx has written, so a doctor can look for
 * their topic before signing up. Names and lengths only: never a note's text, a page number or the book it was written from.
 */
export const PublicNote = z.object({
  slug: Slug,
  title: z.string(),
  /** At a resident's depth, as the path counts it. */
  minutes: z.number().int().min(1),
  /** Other names a doctor may type ("PPH"). */
  names: z.array(z.string()),
});
export type PublicNote = z.infer<typeof PublicNote>;

export const PublicNotes = z.object({
  /** In onboarding's order; a subject with no live note is left out. */
  subjects: z.array(
    z.object({
      id: z.string(),
      /** As a heading says it ("Medicine"). */
      name: z.string(),
      count: z.number().int().min(1),
      /** In reading order. `title` null: notes that sit in no named part. */
      parts: z.array(z.object({ title: z.string().nullable(), notes: z.array(PublicNote).min(1) })),
    }),
  ),
});
export type PublicNotes = z.infer<typeof PublicNotes>;
