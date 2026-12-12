import { TopicDocument } from '@skillrx/contracts';

/** The topic-document schema the content services check against (the import contract), injectable for tests. */
export const DOCUMENT_SCHEMA = Symbol('DOCUMENT_SCHEMA');
export type DocumentSchema = typeof TopicDocument;

export const documentSchemaFor = (): DocumentSchema => TopicDocument;
