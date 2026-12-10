import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { font } from './index';

describe('fonts', () => {
  it('the learner app loads every family the tokens name', () => {
    const layout = readFileSync(resolve(__dirname, '../../../apps/learner/app/_layout.tsx'), 'utf8');
    for (const family of Object.values(font)) expect(layout).toContain(family);
  });
});
