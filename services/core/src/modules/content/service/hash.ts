import { createHash } from 'node:crypto';
import type { TopicDocument } from '@skillrx/contracts';
import { canonicalJson } from '../domain/document';

/** SHA-256 of the document's canonical form: what a reviewer signs off and what makes an import a retry. */
export const hashDocument = (doc: TopicDocument): string => createHash('sha256').update(canonicalJson(doc)).digest('hex');
