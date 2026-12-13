import { createHash } from 'node:crypto';
import { type BookContentsFile, canonicalContents, type TopicDocument } from '@skillrx/contracts';
import { baseString, type StoredContents, type StoredNote } from '../domain/contents-import';
import { canonicalJson } from '../domain/document';

/** SHA-256 of the document's canonical form: what a reviewer signs off and what makes an import a retry. */
export const hashDocument = (doc: TopicDocument): string => createHash('sha256').update(canonicalJson(doc)).digest('hex');

/**
 * SHA-256 of a book's contents file in canonical form (`canonicalContents`): what the import's preview shows and the
 * admin confirms. The content validator takes the same hash of the same string and holds it equal to the one recorded
 * beside the file (`<book>.contents.sha256`).
 */
export const hashContents = (file: BookContentsFile): string => createHash('sha256').update(canonicalContents(file)).digest('hex');

/** The SHA-256 of a book's stored contents and its notes: the `base` a contents preview answers and its import must match. */
export const hashStoredContents = (stored: StoredContents, notes: StoredNote[]): string => createHash('sha256').update(baseString(stored, notes)).digest('hex');
