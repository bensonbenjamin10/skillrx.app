import { getTableConfig } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import { doctors } from './schema/index';

describe('schema', () => {
  it('doctors live in the identity schema with a unique phone', () => {
    const t = getTableConfig(doctors);
    expect(t.schema).toBe('identity');
    expect(t.columns.find((c) => c.name === 'phone_e164')?.isUnique).toBe(true);
  });
});

describe('path schema', () => {
  it('one profile per doctor, in the path schema', async () => {
    const { profiles } = await import('./schema/index');
    const t = getTableConfig(profiles);
    expect(t.schema).toBe('path');
    expect(t.columns.find((c) => c.name === 'doctor_id')?.primary).toBe(true);
    expect(t.foreignKeys).toHaveLength(0); // contexts never join: no key into identity
  });
});

describe('content schema', () => {
  it('topics and versions live in the content schema; at most one draft per topic; no key into identity', async () => {
    const { topics, topicVersions, audit } = await import('./schema/index');
    for (const t of [topics, topicVersions, audit]) expect(getTableConfig(t).schema).toBe('content');
    const v = getTableConfig(topicVersions);
    expect(v.indexes.find((i) => i.config.name === 'topic_versions_one_draft_uq')?.config.unique).toBe(true);
    expect(v.foreignKeys.map((f) => f.reference().foreignTable)).toEqual([topics]);
  });
});
