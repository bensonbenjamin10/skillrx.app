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
  it('switches of stage or goal are kept in the path schema, by doctor and time, with no key into identity', async () => {
    const { goalChanges } = await import('./schema/index');
    const t = getTableConfig(goalChanges);
    expect(t.schema).toBe('path');
    expect(t.foreignKeys).toHaveLength(0);
    expect(t.indexes.find((i) => i.config.name === 'goal_changes_doctor_idx')).toBeDefined();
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

describe('learning schema', () => {
  it('positions and attempts live in the learning schema; one counted attempt per question and phase; no keys into other contexts', async () => {
    const { positions, attempts } = await import('./schema/index');
    for (const t of [positions, attempts]) {
      expect(getTableConfig(t).schema).toBe('learning');
      expect(getTableConfig(t).foreignKeys).toHaveLength(0);
    }
    expect(getTableConfig(attempts).indexes.find((i) => i.config.name === 'attempts_counted_question_uq')?.config.unique).toBe(true);
  });
  it('a finished topic is one row per doctor and topic, keyed by both', async () => {
    const { completions } = await import('./schema/index');
    const c = getTableConfig(completions);
    expect(c.schema).toBe('learning');
    expect(c.primaryKeys[0]?.columns.map((x) => x.name)).toEqual(['doctor_id', 'topic_slug']);
    expect(c.foreignKeys).toHaveLength(0);
  });
});

describe('learning cards schema', () => {
  it('cards, recall sessions and recall answers live in the learning schema; one card per doctor, topic and source; one session per doctor and day', async () => {
    const { cards, recallSessions, recallAnswers } = await import('./schema/index');
    for (const t of [cards, recallSessions, recallAnswers]) {
      expect(getTableConfig(t).schema).toBe('learning');
      expect(getTableConfig(t).foreignKeys).toHaveLength(0);
    }
    expect(getTableConfig(cards).indexes.find((i) => i.config.name === 'cards_source_uq')?.config.unique).toBe(true);
    expect(getTableConfig(recallSessions).indexes.find((i) => i.config.name === 'recall_sessions_day_uq')?.config.unique).toBe(true);
    // A question card pins its answer key; the doctor can set a card aside; a corrected key retires a card.
    const names = getTableConfig(cards).columns.map((c) => c.name);
    for (const n of ['correct_option', 'option_keys', 'picked_text', 'suspended_at', 'retired_at']) expect(names).toContain(n);
    expect(getTableConfig(recallAnswers).columns.map((c) => c.name)).toContain('rated_on');
  });
  it('card reports live in the learning schema: one per doctor, card and live version, pinning what was shown', async () => {
    const { cardReports } = await import('./schema/index');
    expect(getTableConfig(cardReports).schema).toBe('learning');
    const uq = getTableConfig(cardReports).indexes.find((i) => i.config.name === 'card_reports_card_version_uq')?.config;
    expect(uq?.unique).toBe(true);
    expect(uq?.columns.map((c) => (c as { name: string }).name)).toEqual(['doctor_id', 'card_id', 'topic_version']);
    expect(getTableConfig(cardReports).columns.map((c) => c.name)).toEqual(expect.arrayContaining(['doctor_id', 'card_id', 'topic_slug', 'topic_version', 'shown', 'source_kind', 'source_id', 'reason']));
  });
});

describe('ops schema', () => {
  it('the admin connector tables live in the ops schema, keep only hashes, and key only into ops', async () => {
    const { mcpClients, mcpAuthorizations, mcpGrants, mcpConfirmations, mcpToolCalls } = await import('./schema/index');
    const ops = [mcpClients, mcpAuthorizations, mcpGrants, mcpConfirmations, mcpToolCalls];
    for (const t of ops) {
      const c = getTableConfig(t);
      expect(c.schema).toBe('ops');
      for (const f of c.foreignKeys) expect(ops).toContain(f.reference().foreignTable);
      // Secrets are stored as hashes only: no column is named like a raw token.
      expect(c.columns.map((x) => x.name).filter((n) => n !== 'error_code' && /(token|code|secret)$/.test(n))).toEqual([]);
    }
  });
});

describe('messaging schema', () => {
  it('push devices live in the messaging schema, one row per token, no key into identity', async () => {
    const { pushDevices } = await import('./schema/index');
    const c = getTableConfig(pushDevices);
    expect(c.schema).toBe('messaging');
    expect(c.indexes.find((i) => i.config.name === 'push_devices_token_uq')?.config.unique).toBe(true);
    expect(c.foreignKeys).toHaveLength(0);
  });
});

describe('engagement schema', () => {
  it('one reminder per doctor and reading day, in the engagement schema, with no key into identity', async () => {
    const { reminders } = await import('./schema/index');
    const t = getTableConfig(reminders);
    expect(t.schema).toBe('engagement');
    expect(t.foreignKeys).toHaveLength(0);
    expect(t.indexes.find((i) => i.config.name === 'reminders_doctor_day_uq')?.config.unique).toBe(true);
  });
});
