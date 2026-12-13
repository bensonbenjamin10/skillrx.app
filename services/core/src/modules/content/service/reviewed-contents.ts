import { REVIEWED_CONTENTS } from '@skillrx/contracts';

/** The contents files this build vouches for: book slug → the SHA-256 of the reviewed file. */
export type ReviewedContents = ReadonlyMap<string, string>;
export const REVIEWED = Symbol('REVIEWED_CONTENTS');

/** What the build records (`REVIEWED_CONTENTS`, held equal to the repository's files by the content validator). */
export const reviewedContents = (): ReviewedContents => new Map(Object.entries(REVIEWED_CONTENTS));
