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
