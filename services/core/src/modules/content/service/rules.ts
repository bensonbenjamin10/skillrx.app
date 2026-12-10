import { DEFAULT_CONTENT_ASSET_HOSTS, topicDocument } from '@skillrx/contracts';
import type { Env } from '../../../config/env';

/** The topic-document schema this deployment runs: the contract's rules with its asset hosts (CONTENT_ASSET_HOSTS). */
export const DOCUMENT_SCHEMA = Symbol('DOCUMENT_SCHEMA');
export type DocumentSchema = ReturnType<typeof topicDocument>;

export const documentSchemaFor = (env: Pick<Env, 'CONTENT_ASSET_HOSTS'>): DocumentSchema =>
  topicDocument({ assetHosts: env.CONTENT_ASSET_HOSTS.length ? env.CONTENT_ASSET_HOSTS : DEFAULT_CONTENT_ASSET_HOSTS });
