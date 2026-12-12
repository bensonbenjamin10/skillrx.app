import type { ActiveFile, ActiveManifest, ActiveProof, ActiveSignature, ActiveTutorPack } from '@skillrx/contracts';

/**
 * Pure rules of an imported Alpha active lesson (ADR-0008 §6; Alpha ADR-0050): where its files and documents are kept.
 * The bytes are content-addressed by the package's contentHash, so
 * a stored key never changes; the library entry is pinned by the sha256 of the signed manifest.
 */

/** A served file of a package, as the content side exported it. */
export const lessonFileKey = (contentHash: string, path: string): string => `active/${contentHash}/package/${path}`;
/**
 * The four signed documents of ONE signed manifest, keyed by its pin (two signed manifests may share a contentHash: the
 * same files with a corrected tutor pack or title). Read back to serve a run and, later, to ground Rx, and checked
 * against the pin each time they are loaded.
 */
export const lessonDocsKey = (contentHash: string, pin: string): string => `active/${contentHash}/docs-${pin}.json`;

/** What the library keeps of a lesson besides its files. The tutor pack is for the server only, never served. */
export interface LessonDocs {
  manifest: ActiveManifest;
  tutor: ActiveTutorPack;
  proof: ActiveProof;
  signature: ActiveSignature;
}

/** A package that passed every check, ready to copy into our bucket. */
export interface CheckedLesson extends LessonDocs {
  /** The sha256 of the signed manifest's canonical text: the library pin. */
  pin: string;
  files: ActiveFile[];
  bytes: number;
}
