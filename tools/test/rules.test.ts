import { describe, expect, it } from 'vitest';
import {
  checkAll, componentBudget, controllerRoutes, copyWords, crossContext, deviceShape, typeScale, fileSize, layering, migrationsJournal, sha256, vendors,
} from '../src/rules.ts';

const lines = (n: number) => Array.from({ length: n }, (_, i) => `const a${i} = ${i};`).join('\n') + '\n';

describe('size budgets', () => {
  it('fails a file over 400 lines and passes one at 400', () => {
    expect(fileSize({ path: 'x.ts', text: lines(401) })).toHaveLength(1);
    expect(fileSize({ path: 'x.ts', text: lines(400) })).toHaveLength(0);
    expect(fileSize({ path: 'content/medicine/x.json', text: lines(900) })).toHaveLength(0); // data, ADR-0003
    expect(fileSize({ path: 'content/validate.ts', text: lines(401) })).toHaveLength(1);
  });
  it('fails a component file over 300 lines', () => {
    expect(componentBudget({ path: 'apps/learner/app/a.tsx', text: lines(301) })).toHaveLength(1);
    expect(componentBudget({ path: 'services/core/src/a.tsx', text: lines(301) })).toHaveLength(0);
    expect(componentBudget({ path: 'apps/website/src/components/a.tsx', text: lines(301) })).toHaveLength(1);
  });
  it('fails two exported components in one file', () => {
    const text = 'export function A() { return null; }\nexport const B = () => null;\n';
    expect(componentBudget({ path: 'packages/ui/src/a.tsx', text })[0]?.rule).toBe('one-component');
  });
  it('fails a controller with 11 routes', () => {
    const text = '@Controller()\n' + Array.from({ length: 11 }, () => '@Get()\nx() {}').join('\n');
    expect(controllerRoutes({ path: 'services/core/src/modules/ops/http/a.controller.ts', text })).toHaveLength(1);
  });
});

describe('vendors', () => {
  it('fails a DB client in a service', () => {
    const v = vendors({ path: 'services/core/src/modules/ops/service/a.service.ts', text: "import { sql } from 'drizzle-orm';" });
    expect(v[0]?.rule).toBe('vendors');
  });
  it('allows a DB client in a repository and in packages/db', () => {
    expect(vendors({ path: 'services/core/src/modules/ops/repository/a.repository.ts', text: "import { sql } from 'drizzle-orm';" })).toHaveLength(0);
    expect(vendors({ path: 'packages/db/src/client.ts', text: "import postgres from 'postgres';" })).toHaveLength(0);
  });
  it('fails a vendor SDK anywhere but its adapter', () => {
    expect(vendors({ path: 'services/core/src/modules/identity/service/a.ts', text: "import twilio from 'twilio';" })).toHaveLength(1);
    expect(vendors({ path: 'apps/learner/app/a.tsx', text: "import Purchases from 'react-native-purchases';" })).toHaveLength(1);
    // ADR-0007: the store SDK in its one app adapter only, and only that SDK there.
    expect(vendors({ path: 'apps/learner/src/checkout/store/store.native.ts', text: "import Purchases from 'react-native-purchases';" })).toHaveLength(0);
    expect(vendors({ path: 'apps/learner/src/checkout/store/store.native.ts', text: "import twilio from 'twilio';" })).toHaveLength(1);
    expect(vendors({ path: 'apps/learner/src/checkout/store/store.ts', text: "import Purchases from 'react-native-purchases';" })).toHaveLength(1);
    expect(vendors({ path: 'services/core/src/adapters/twilio/verify.adapter.ts', text: "import twilio from 'twilio';" })).toHaveLength(0);
  });
  it('keeps the MCP SDK in its adapter (ADR-0004)', () => {
    const text = "import { Server } from '@modelcontextprotocol/sdk/server/index.js';";
    expect(vendors({ path: 'services/core/src/modules/ops/http/mcp.controller.ts', text })).toHaveLength(1);
    expect(vendors({ path: 'services/core/src/adapters/mcp/sdk-endpoint.adapter.ts', text })).toHaveLength(0);
  });
  it('fails a vendor URL outside an adapter', () => {
    expect(vendors({ path: 'services/core/src/x.ts', text: "fetch('https://verify.twilio.com/v2')" })).toHaveLength(1);
  });
  it('keeps Google Text-to-Speech in its adapter (Listen, R1-25 P2b)', () => {
    const text = "const URL = 'https://texttospeech.googleapis.com/v1beta1/text:synthesize';";
    expect(vendors({ path: 'services/core/src/modules/content/service/listen-recorder.service.ts', text })).toHaveLength(1);
    expect(vendors({ path: 'services/core/src/adapters/google-tts/google-tts.adapter.ts', text })).toHaveLength(0);
  });
  it('allows the checkout host in the learner checkout model only, and no other host there (ADR-0005 addendum)', () => {
    expect(vendors({ path: 'apps/learner/src/checkout/model.ts', text: "const H = 'checkout.razorpay.com';" })).toHaveLength(0);
    expect(vendors({ path: 'apps/learner/src/checkout/model.ts', text: "fetch('https://api.razorpay.com/v1')" })).toHaveLength(1);
    expect(vendors({ path: 'apps/learner/src/checkout/gateway.ts', text: "const H = 'checkout.razorpay.com';" })).toHaveLength(1);
  });
});

describe('cross-context and layering', () => {
  it('fails importing another context internals, allows its index', () => {
    const p = 'services/core/src/modules/billing/service/meter.service.ts';
    expect(crossContext({ path: p, text: "import { X } from '../../identity/service/x.service';" })).toHaveLength(1);
    expect(crossContext({ path: p, text: "import { X } from '../../identity/index';" })).toHaveLength(0);
    expect(crossContext({ path: p, text: "import { X } from '../../identity';" })).toHaveLength(0);
  });
  it('fails domain importing outward', () => {
    const p = 'services/core/src/modules/path/domain/plan.ts';
    expect(layering({ path: p, text: "import { z } from 'zod';" })).toHaveLength(1);
    expect(layering({ path: p, text: "import { x } from '../service/plan.service';" })).toHaveLength(1);
  });
  it('fails a controller importing a repository or an adapter', () => {
    const p = 'services/core/src/modules/ops/http/health.controller.ts';
    expect(layering({ path: p, text: "import { R } from '../repository/health.repository';" })).toHaveLength(1);
    expect(layering({ path: p, text: "import { A } from '../../../adapters/postgres/ping';" })).toHaveLength(1);
    expect(layering({ path: p, text: "import { S } from '../service/health.service';" })).toHaveLength(0);
  });
});

describe('device shape', () => {
  it('fails Dimensions.get in a screen, allows it in the layout seam', () => {
    expect(deviceShape({ path: 'apps/learner/app/index.tsx', text: "Dimensions.get('window')" })).toHaveLength(1);
    expect(deviceShape({ path: 'packages/ui/src/layout.ts', text: "Dimensions.get('window')" })).toHaveLength(0);
  });
});

describe('migrations', () => {
  it('fails a SQL file missing from the journal', () => {
    const files = [
      { path: 'packages/db/drizzle/meta/_journal.json', text: JSON.stringify({ entries: [{ tag: '0000_a' }] }) },
      { path: 'packages/db/drizzle/0000_a.sql', text: '' },
      { path: 'packages/db/drizzle/0001_hand.sql', text: '' },
    ];
    expect(migrationsJournal(files).filter((v) => v.message.includes('journal')).map((v) => v.path)).toEqual(['packages/db/drizzle/0001_hand.sql']);
  });
  it('allows a custom migration only when its whole text is an allowlisted CREATE EXTENSION (ADR-0014)', () => {
    const snap = (id: string, tables: unknown) => JSON.stringify({ id, prevId: 'x', tables });
    const files = (custom: string, generated = 'create table b ();') => {
      const fs = [
        { path: 'packages/db/drizzle/meta/_journal.json', text: JSON.stringify({ entries: [{ tag: '0000_a' }, { tag: '0001_ext' }, { tag: '0002_b' }] }) },
        { path: 'packages/db/drizzle/meta/0000_snapshot.json', text: snap('a', { a: 1 }) },
        { path: 'packages/db/drizzle/meta/0001_snapshot.json', text: snap('b', { a: 1 }) },
        { path: 'packages/db/drizzle/meta/0002_snapshot.json', text: snap('c', { a: 1, b: 1 }) },
        { path: 'packages/db/drizzle/0000_a.sql', text: 'create table a ();' },
        { path: 'packages/db/drizzle/0001_ext.sql', text: custom },
        { path: 'packages/db/drizzle/0002_b.sql', text: generated },
      ];
      fs.push({ path: 'packages/db/drizzle/checksums.json', text: JSON.stringify(Object.fromEntries(fs.filter((f) => f.path.endsWith('.sql')).map((f) => [f.path.replace(/^.*\//, ''), sha256(f.text)]))) });
      return fs;
    };
    expect(migrationsJournal(files('CREATE EXTENSION IF NOT EXISTS vector;\n'))).toHaveLength(0);
    expect(migrationsJournal(files('CREATE EXTENSION IF NOT EXISTS vector;\ndelete from identity.doctors;'))).toHaveLength(1);
    expect(migrationsJournal(files('update content.topics set slug = 1;'))).toHaveLength(1);
    expect(migrationsJournal(files('CREATE EXTENSION IF NOT EXISTS vector;', 'create extension pg_trgm; create table b ();'))).toHaveLength(1);
    // A comment cannot hide the statement, and a deleted snapshot cannot disguise a migration.
    expect(migrationsJournal(files('CREATE EXTENSION IF NOT EXISTS vector;', 'create/**/extension pg_trgm; create table b ();'))).toHaveLength(1);
    const noSnap = files('CREATE EXTENSION IF NOT EXISTS vector;').filter((f) => !f.path.endsWith('0001_snapshot.json'));
    expect(migrationsJournal(noSnap).map((v) => v.message)).toContain('every migration keeps its drizzle snapshot (packages/db/drizzle/meta)');
  });
});

describe('checkAll', () => {
  it('returns nothing for a clean file', () => {
    expect(checkAll([{ path: 'packages/contracts/src/a.ts', text: "import { z } from 'zod';\n" }])).toEqual([]);
  });
  it('leaves drizzle\'s generated journal out of the size budget (ADR-0029), but not a source file of the same length', () => {
    const long = Array.from({ length: 450 }, () => '').join('\n');
    const journal = JSON.stringify({ entries: [] }) + long;
    expect(checkAll([{ path: 'packages/db/drizzle/meta/_journal.json', text: journal }]).filter((v) => v.rule === 'size')).toEqual([]);
    expect(checkAll([{ path: 'packages/contracts/src/a.ts', text: long }]).map((v) => v.rule)).toContain('size');
  });
  it('the exemption is that one path and the size rule only (review L6)', () => {
    const long = JSON.stringify({ entries: [] }) + Array.from({ length: 450 }, () => '').join('\n');
    // Another JSON beside it, or a journal elsewhere, is still held to the budget.
    for (const path of ['packages/db/drizzle/meta/notes.json', 'packages/other/drizzle/meta/_journal.json'])
      expect(checkAll([{ path, text: long }]).map((v) => v.rule), path).toContain('size');
    expect(fileSize({ path: 'packages/db/drizzle/meta/_journal.json', text: long })).toEqual([]);
  });
});

describe('review round 1 holes', () => {
  const svc = 'services/core/src/modules/billing/service/meter.service.ts';
  it('treats @skillrx/db as a DB client outside repositories and the pool wiring', () => {
    expect(vendors({ path: svc, text: "import { createDb } from '@skillrx/db';" })).toHaveLength(1);
    expect(vendors({ path: 'apps/learner/app/a.tsx', text: "import { createDb } from '@skillrx/db';" })).toHaveLength(1);
    expect(vendors({ path: 'services/core/src/platform/database.module.ts', text: "import { createDb } from '@skillrx/db';" })).toHaveLength(0);
  });
  it('lets a repository read only its own context tables', () => {
    const repo = 'services/core/src/modules/billing/repository/meter.repository.ts';
    expect(vendors({ path: repo, text: "import { doctors } from '@skillrx/db/schema/identity';" })[0]?.rule).toBe('cross-context');
    expect(vendors({ path: repo, text: "import { meters } from '@skillrx/db/schema/billing';" })).toHaveLength(0);
  });
  it('does not accept a *.repository.ts outside a repository folder', () => {
    expect(vendors({ path: 'services/core/src/modules/ops/http/x.repository.ts', text: "import { sql } from 'drizzle-orm';" })).toHaveLength(1);
  });
  it('bans Supabase and catches template-literal imports', () => {
    expect(vendors({ path: 'packages/ui/src/a.ts', text: "import { createClient } from '@supabase/supabase-js';" })).toHaveLength(1);
    expect(vendors({ path: svc, text: 'await import(`pg`);' })).toHaveLength(1);
  });
  it('catches every way of reading the window outside the seam', () => {
    for (const text of ['useWindowDimensions()', "import { Dimensions as D } from 'react-native'; D.get('window')", "Dimensions['get']('window')"])
      expect(deviceShape({ path: 'apps/learner/app/x.tsx', text })).toHaveLength(1);
    expect(deviceShape({ path: 'apps/console/app/x.tsx', text: 'window.innerWidth' })).toHaveLength(1);
    expect(deviceShape({ path: 'packages/ui/src/useLayout.ts', text: 'useWindowDimensions()' })).toHaveLength(0);
  });
  it('domain imports only its own domain', () => {
    const p = 'services/core/src/modules/path/domain/plan.ts';
    expect(layering({ path: p, text: "import { log } from '../../../platform/log';" })).toHaveLength(1);
    expect(layering({ path: p, text: "import { X } from '../../identity';" })).toHaveLength(1);
    expect(layering({ path: p, text: "import { Week } from './week';" })).toHaveLength(0);
  });
  it('a module root holds only index.ts and the Nest module', () => {
    expect(layering({ path: 'services/core/src/modules/ops/helpers.ts', text: '' })).toHaveLength(1);
    expect(layering({ path: 'services/core/src/modules/ops/ops.module.ts', text: '' })).toHaveLength(0);
  });
  it('checks cross-context imports from platform code too', () => {
    expect(crossContext({ path: 'services/core/src/platform/x.ts', text: "import { R } from '../modules/ops/repository/database-probe';" })).toHaveLength(1);
    expect(crossContext({ path: 'services/core/src/app.module.ts', text: "import { OpsModule } from './modules/ops';" })).toHaveLength(0);
  });
  it('fails a hand-edited migration by checksum', () => {
    const files = [
      { path: 'packages/db/drizzle/meta/_journal.json', text: JSON.stringify({ entries: [{ tag: '0000_a' }] }) },
      { path: 'packages/db/drizzle/0000_a.sql', text: 'create table a();' },
      { path: 'packages/db/drizzle/checksums.json', text: JSON.stringify({ '0000_a.sql': sha256('create table a ();') }) },
    ];
    expect(migrationsJournal(files)).toHaveLength(1);
    files[2]!.text = JSON.stringify({ '0000_a.sql': sha256('create table a();') });
    expect(migrationsJournal(files)).toHaveLength(0);
  });
  it('counts components, not constants', () => {
    expect(componentBudget({ path: 'packages/ui/src/a.tsx', text: 'export function A() {}\nexport const MAX = 3;\n' })).toHaveLength(0);
    expect(componentBudget({ path: 'packages/ui/src/a.tsx', text: 'export function A() {}\nexport const B = memo(() => null);\n' })).toHaveLength(1);
  });
  it('finds controllers by decorator, not filename', () => {
    const text = '@Controller()\nclass X {' + Array.from({ length: 11 }, () => '@Get() a() {}').join('\n') + '}';
    expect(controllerRoutes({ path: 'services/core/src/modules/ops/http/routes.ts', text })).toHaveLength(1);
  });
});

describe('review round 2', () => {
  const screen = 'apps/learner/app/x.tsx';
  it.each([
    'innerWidth', 'matchMedia("(min-width: 600px)")', 'globalThis.innerWidth', 'self.innerWidth', 'window?.innerWidth',
    "window['innerWidth']", 'const { innerWidth } = window', 'document.documentElement.clientWidth', 'window.visualViewport',
    'screen.availWidth', "addEventListener('resize', f)", 'useSafeAreaFrame()', 'initialWindowMetrics', "import { useMediaQuery } from 'react-responsive'",
  ])('flags %s outside the seam', (text) => {
    expect(deviceShape({ path: screen, text })).toHaveLength(1);
  });
  it('ignores comments and flags @media in console CSS', () => {
    expect(deviceShape({ path: screen, text: '// Dimensions are inherited from <Screen>\n/* innerWidth */' })).toHaveLength(0);
    expect(deviceShape({ path: 'apps/console/app/x.css', text: '@media (min-width: 600px) {}' })).toHaveLength(1);
  });
  it('lets a test sit in any layer', () => {
    expect(layering({ path: 'services/core/src/modules/path/domain/plan.test.ts', text: "import { it } from 'vitest';" })).toHaveLength(0);
    expect(layering({ path: 'services/core/src/modules/ops/ops.test.ts', text: '' })).toHaveLength(0);
  });
  it('closes the schema guard side doors', () => {
    const repo = 'services/core/src/modules/learning/repository/a.repository.ts';
    expect(vendors({ path: repo, text: "import { doctors } from '../../../../../../packages/db/src/schema/identity';" })).toHaveLength(1);
    expect(vendors({ path: 'services/core/src/adapters/x/a.ts', text: "import { doctors } from '@skillrx/db/schema/identity';" })).toHaveLength(1);
    expect(vendors({ path: 'apps/learner/app/a.test.tsx', text: "import postgres from 'postgres';" })).toHaveLength(1);
  });
});

describe('type scale', () => {
  it('fails a raw fontSize in the learner app and the UI kit', () => {
    expect(typeScale({ path: 'apps/learner/src/x.tsx', text: 'const s = { fontSize: 14 };' })).toHaveLength(1);
    expect(typeScale({ path: 'packages/ui/src/x.tsx', text: 'fontSize: 9' })).toHaveLength(1);
  });
  it('passes a token, a test and other apps', () => {
    expect(typeScale({ path: 'apps/learner/src/x.tsx', text: 'fontSize: type.body.size' })).toHaveLength(0);
    expect(typeScale({ path: 'apps/learner/src/x.test.tsx', text: 'fontSize: 14' })).toHaveLength(0);
    expect(typeScale({ path: 'apps/console/app/x.tsx', text: 'fontSize: 14' })).toHaveLength(0);
  });
});

describe('copy words (round 3, A3-09)', () => {
  it('flags the retired "block" and three-dot ellipses in prose the doctor reads', () => {
    expect(copyWords({ path: 'apps/learner/src/W.tsx', text: '<Text>Quick check, a few blocks later: salmon rash?</Text>' })).toHaveLength(1);
    expect(copyWords({ path: 'apps/learner/src/W.tsx', text: "const a = 'Loading the block from your note';" })).toHaveLength(1);
    expect(copyWords({ path: 'apps/learner/src/W.tsx', text: "const a = 'Searching your notes...';" })).toHaveLength(1);
    expect(copyWords({ path: 'apps/learner/src/W.tsx', text: 'const a = "Nothing you\'ve done is lost";' })).toHaveLength(1);
    // The website's components are copy (ADR-0020); its stored examples quote a published note word for word.
    expect(copyWords({ path: 'apps/website/src/components/W.tsx', text: "<p>We'll plan it</p>" })).toHaveLength(1);
    expect(copyWords({ path: 'apps/website/src/data/examples.ts', text: "const a = \"In adult-onset Still's disease\";" })).toHaveLength(0);
    expect(copyWords({ path: 'apps/learner/src/W.tsx', text: 'const a = "Nothing you’ve done is lost";' })).toEqual([]);
  });
  it('leaves code alone: type names, imports, spreads, template expressions and comments', () => {
    const code = "import { Rich } from './blocks/Rich';\nif (b.type === 'block') x = { ...s, k: 1 };\nconst t = `Case · ${block.title}`;\n// a block comment";
    expect(copyWords({ path: 'apps/learner/src/W.tsx', text: code })).toEqual([]);
    expect(copyWords({ path: 'services/core/src/x.ts', text: "const a = 'a few blocks later';" })).toEqual([]);
  });
  const W = (text: string) => copyWords({ path: 'apps/learner/src/W.tsx', text });
  it('reads JSX as JSX: a count before a retired word, a template, and copy props', () => {
    expect(W('const v = <Text>{n} blocks left</Text>;')).toHaveLength(1);
    expect(W('const v = <Text>{`${n} blocks left`}</Text>;')).toHaveLength(1);
    expect(W('const v = <Text>{busy ? "Loading..." : label}</Text>;')).toHaveLength(1);
    expect(W('const v = <Button title="Loading..." />;')).toHaveLength(1);
    expect(W('const v = <View accessibilityLabel={`${n} blocks`} />;')).toHaveLength(1);
    expect(W('const v = <TextInput placeholder={"Search..."} />;')).toHaveLength(1);
  });
  it('catches a straight apostrophe after a template expression and in an escaped string with no space', () => {
    expect(W("const a = `${name}'s path`;")).toHaveLength(1);
    expect(W("const a = 'doctor\\'s';")).toHaveLength(1);
    expect(W("const a = 'Loading...';")).toHaveLength(1);
  });
  it('raises no false positive on JSX-like comparisons, keys, case labels or module names', () => {
    expect(W('const v = <View>{i > blocks.length ? 1 : i < 2}</View>;')).toEqual([]);
    expect(W("const k = i > blocks.length ? 1 : i < 2;")).toEqual([]);
    expect(W("switch (b.type) { case 'block': break; }\nconst x = { 'block': 1 }[k];\nconst ok = b.kind !== 'blocks';")).toEqual([]);
    expect(W("import { a } from './blocks/a';\ntype T = 'block' | 'section';")).toEqual([]);
    expect(W('const v = <BlockView key={b.id} block={b} style={styles.block} />;')).toEqual([]);
  });
});
