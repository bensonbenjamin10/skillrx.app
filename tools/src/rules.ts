import { createHash } from 'node:crypto';
import { copyWords } from './copy-lint.ts';
import type { SourceFile, Violation } from './types.ts';

/**
 * The CI-enforced rules of CLAUDE.md §3, as pure functions over (path, text) so they can be tested with fixtures.
 * A rule that blocks you is changed by an ADR, never by an exception here. The allowlist below is shrink-only.
 */

export type { SourceFile, Violation } from './types.ts';
export { copyWords } from './copy-lint.ts';

/** Shrink-only. Each entry names the rule, the file and the reason. Empty is the goal. */
export const ALLOWLIST: ReadonlyArray<{ rule: string; path: string; reason: string }> = [];

const lineCount = (text: string): number => text.split('\n').length - (text.endsWith('\n') ? 1 : 0);

/** The one generated file the size rule leaves out by path (ADR-0029); every other rule still reads it. */
export const DRIZZLE_JOURNAL = 'packages/db/drizzle/meta/_journal.json';

/** Rule 4: any file ≤ 400 lines. */
export function fileSize(f: SourceFile): Violation[] {
  // Content packs are data checked against the import contract, not code (ADR-0003).
  if (/^content\/.+\.json$/.test(f.path)) return [];
  // Drizzle's generated migration journal grows a few lines with every migration (ADR-0029): this one file, this rule.
  if (f.path === DRIZZLE_JOURNAL) return [];
  const n = lineCount(f.text);
  return n > 400 ? [{ rule: 'size', path: f.path, message: `${n} lines (max 400)` }] : [];
}

const isComponentFile = (p: string): boolean =>
  p.endsWith('.tsx') && /^(apps\/(learner|console|website)|packages\/ui)\//.test(p) && !/\.test\.tsx$/.test(p);

/** Rule 4: React component file ≤ 300 lines, one exported component per file. */
export function componentBudget(f: SourceFile): Violation[] {
  if (!isComponentFile(f.path)) return [];
  const out: Violation[] = [];
  const n = lineCount(f.text);
  if (n > 300) out.push({ rule: 'component-size', path: f.path, message: `${n} lines (max 300 for a component file)` });
  const exported = [
    ...(f.text.match(/^export\s+(default\s+)?function\s+[A-Z]\w*/gm) ?? []),
    ...(f.text.match(/^export\s+const\s+[A-Z]\w*\s*(:[^=]+)?=\s*(\(|async\s*\(|memo\(|forwardRef|React\.)/gm) ?? []),
    ...(f.text.match(/^export\s+(default\s+)?class\s+[A-Z]\w*\s+extends\s+(React\.)?(Pure)?Component/gm) ?? []),
    ...(f.text.match(/^export\s+default\s+(memo|forwardRef)\(/gm) ?? []),
  ];
  if (exported.length > 1)
    out.push({ rule: 'one-component', path: f.path, message: `${exported.length} exported components (max 1)` });
  return out;
}

/** Rule 4: a controller has at most 10 routes. */
export function controllerRoutes(f: SourceFile): Violation[] {
  if (!/@Controller\(/.test(f.text)) return [];
  const routes = f.text.match(/@(Get|Post|Put|Patch|Delete|Head|Options|All)\(/g) ?? [];
  return routes.length > 10
    ? [{ rule: 'controller-routes', path: f.path, message: `${routes.length} routes (max 10)` }]
    : [];
}

/** Packages that are database clients or vendor SDKs. */
const DB_CLIENTS = ['drizzle-orm', 'postgres', 'pg', '@neondatabase/serverless', '@skillrx/db'];
const VENDOR_SDKS = [
  'twilio', '@google/genai', '@google/generative-ai', 'react-native-purchases', '@revenuecat/purchases-js',
  '@aws-sdk/client-s3', 'expo-server-sdk', '@cloudflare/realtimekit', '@cloudflare/realtimekit-react-native',
  'razorpay', 'firebase', 'firebase-admin', 'openai', '@anthropic-ai/sdk', 'livekit-server-sdk',
  // The MCP protocol SDK (ADR-0004): only services/core/src/adapters/mcp speaks the protocol.
  '@modelcontextprotocol/sdk',
];
/** Banned outright: the stack ADR-0001 replaced. */
const BANNED = ['@supabase/supabase-js', '@supabase/ssr', 'supabase'];
/** Vendor hostnames that must not appear in code outside an adapter. */
/**
 * The narrowest exceptions to the host rule, each by file and host, with its ADR. The learner app checks the checkout
 * script's host before loading the URL the server sent (ADR-0005, addendum: review L12); it never calls the host itself.
 */
const HOST_EXCEPTIONS: Record<string, string[]> = { 'apps/learner/src/checkout/model.ts': ['checkout.razorpay.com'] };
/**
 * Client-side vendor SDKs allowed in exactly one app adapter file each, behind a port the app owns (ADR-0007: store
 * purchase must run on the device through the store's own billing, so it cannot sit on the server).
 */
const CLIENT_SDK_ADAPTERS: Record<string, string[]> = { 'apps/learner/src/checkout/store/store.native.ts': ['react-native-purchases'] };
const VENDOR_HOSTS = ['verify.twilio.com', 'api.twilio.com', 'generativelanguage.googleapis.com', 'api.anthropic.com', 'api.revenuecat.com', 'api.razorpay.com', 'checkout.razorpay.com', 'r2.cloudflarestorage.com', 'exp.host', 'texttospeech.googleapis.com'];

const importsOf = (text: string): string[] => {
  const out: string[] = [];
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"`]([^'"`]+)['"`]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)|^import\s*['"]([^'"]+)['"]/gm;
  for (const m of text.matchAll(re)) out.push((m[1] ?? m[2] ?? m[3] ?? m[4])!);
  return out;
};
const pkgOf = (spec: string): string => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]!);

const isAdapter = (p: string): boolean => /^services\/core\/src\/adapters\//.test(p);
const isRepository = (p: string): boolean => /^services\/core\/src\/modules\/[a-z-]+\/repository\/[^/]+\.repository\.ts$/.test(p);
/** The one place that opens the pool. */
const isDbWiring = (p: string): boolean => p === 'services/core/src/platform/database.module.ts';
const isDbPackage = (p: string): boolean => p.startsWith('packages/db/');
const isTest = (p: string): boolean => /\.(test|spec)\.tsx?$/.test(p);

/** Rule 2: no DB client or vendor SDK outside a repository, adapter, or packages/db. */
export function vendors(f: SourceFile): Violation[] {
  if (f.path.startsWith('tools/')) return [];
  const out: Violation[] = [];
  for (const spec of importsOf(f.text)) {
    const pkg = pkgOf(spec);
    const testMayUseDb = isTest(f.path) && /^(services\/core|packages\/db)\//.test(f.path);
    if (DB_CLIENTS.includes(pkg) && !(isRepository(f.path) || isAdapter(f.path) || isDbPackage(f.path) || isDbWiring(f.path) || testMayUseDb))
      out.push({ rule: 'vendors', path: f.path, message: `DB client "${pkg}" outside a repository or adapter` });
    if (BANNED.includes(pkg)) out.push({ rule: 'vendors', path: f.path, message: `"${pkg}" is replaced by ADR-0001` });
    // A repository reads only its own context's tables (CLAUDE.md §2).
    const own = /^services\/core\/src\/modules\/([a-z-]+)\//.exec(f.path)?.[1];
    const target = spec.startsWith('.') ? resolveRel(f.path, spec) : '';
    const pkgRoot = (p: string) => p.split('/').slice(0, 2).join('/');
    if (target.startsWith('packages/') && pkgRoot(target) !== pkgRoot(f.path))
      out.push({ rule: 'vendors', path: f.path, message: `reaches into a package by path (${spec}); import the package` });
    const schemaCtx = /^@skillrx\/db\/schema\/([a-z-]+)$/.exec(spec)?.[1];
    if (schemaCtx && (isAdapter(f.path) || isDbWiring(f.path)))
      out.push({ rule: 'cross-context', path: f.path, message: 'adapters and the pool wiring read no context tables' });
    if (schemaCtx && own && schemaCtx !== own)
      out.push({ rule: 'cross-context', path: f.path, message: `reads the ${schemaCtx} context's tables; call its service` });
    if (VENDOR_SDKS.includes(pkg) && !isAdapter(f.path) && !CLIENT_SDK_ADAPTERS[f.path]?.includes(pkg))
      out.push({ rule: 'vendors', path: f.path, message: `vendor SDK "${pkg}" outside services/core/src/adapters/<vendor>` });
  }
  if (!isAdapter(f.path) && !isTest(f.path))
    for (const host of VENDOR_HOSTS)
      if (f.text.includes(host) && !HOST_EXCEPTIONS[f.path]?.includes(host)) out.push({ rule: 'vendors', path: f.path, message: `vendor URL "${host}" outside an adapter` });
  return out;
}

const MODULE_RE = /^services\/core\/src\/modules\/([a-z-]+)\/(.*)$/;

/**
 * Rule 3: no cross-context imports. A context may import another context only through its public entry
 * `modules/<other>/index.ts`, which exports the service and contract types.
 */
export function crossContext(f: SourceFile): Violation[] {
  // Tests may reach internals to swap a port for a fake.
  if (!f.path.startsWith('services/core/src/') || isTest(f.path)) return [];
  const own = MODULE_RE.exec(f.path)?.[1] ?? null;
  const out: Violation[] = [];
  for (const spec of importsOf(f.text)) {
    if (!spec.startsWith('.')) continue;
    const resolved = resolveRel(f.path, spec);
    const t = MODULE_RE.exec(resolved);
    if (!t || t[1] === own) continue;
    const rest = t[2]!.replace(/\.(ts|js)$/, '');
    if (rest !== 'index' && rest !== '' && !(f.path === 'services/core/src/app.module.ts' && /^[a-z-]+\.module$/.test(rest)))
      out.push({ rule: 'cross-context', path: f.path, message: `imports ${t[1]} internals (${spec}); use modules/${t[1]}/index.ts` });
  }
  return out;
}

const LAYERS = ['domain', 'repository', 'service', 'http'] as const;
type Layer = (typeof LAYERS)[number];
/** Which layers each layer may import, inside its own context. */
const MAY_IMPORT: Record<Layer, Layer[]> = {
  domain: ['domain'],
  repository: ['domain', 'repository'],
  service: ['domain', 'repository', 'service'],
  http: ['service', 'domain', 'http'],
};
const layerOf = (rest: string): Layer | null => {
  const seg = rest.split('/')[0];
  return (LAYERS as readonly string[]).includes(seg ?? '') ? (seg as Layer) : null;
};

/** Rule 1: dependencies point inward. Domain imports nothing outward; controllers never reach a repository. */
export function layering(f: SourceFile): Violation[] {
  const m = MODULE_RE.exec(f.path);
  if (!m) return [];
  const from = layerOf(m[2]!);
  // A test sits beside what it tests and may import its test runner and that layer's fakes.
  if (isTest(f.path)) return [];
  if (!from) {
    // A module's root holds only its public entry and its Nest module.
    const name = m[2]!;
    return /^(index|[a-z-]+\.module)\.ts$/.test(name)
      ? []
      : [{ rule: 'layering', path: f.path, message: 'a module root holds only index.ts and <context>.module.ts; put this in a layer' }];
  }
  const out: Violation[] = [];
  for (const spec of importsOf(f.text)) {
    if (from === 'domain') {
      const inDomain = spec.startsWith('.') && resolveRel(f.path, spec).startsWith(`services/core/src/modules/${m[1]}/domain/`);
      if (!inDomain && spec !== '@skillrx/contracts')
        out.push({ rule: 'layering', path: f.path, message: `domain imports "${spec}"; domain imports only its own domain and contracts` });
      continue;
    }
    if (!spec.startsWith('.')) continue;
    const resolved = resolveRel(f.path, spec);
    if (resolved.startsWith('services/core/src/adapters/'))
      out.push({ rule: 'layering', path: f.path, message: `imports an adapter (${spec}); adapters are wired at the composition root` });
    const t = MODULE_RE.exec(resolved);
    if (!t || t[1] !== m[1]) continue;
    const to = layerOf(t[2]!);
    if (to && !MAY_IMPORT[from].includes(to))
      out.push({ rule: 'layering', path: f.path, message: `${from} imports ${to} (${spec})` });
  }
  return out;
}

/** Rule 9: device shape is inherited. No Dimensions.get() in screens; the layout seam is the only reader. */
const SEAM = ['packages/ui/src/layout.ts', 'packages/ui/src/useLayout.ts'];
const stripComments = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

export function deviceShape(f: SourceFile): Violation[] {
  if (!/^(apps\/(learner|console)|packages\/ui)\//.test(f.path) || isTest(f.path) || SEAM.includes(f.path)) return [];
  if (f.path.endsWith('.css'))
    return /@media\b/.test(f.text)
      ? [{ rule: 'device-shape', path: f.path, message: '@media outside the layout seam; widths come from tokens and the seam' }]
      : [];
  const code = stripComments(f.text);
  const reads = [
    /\b(Dimensions|useWindowDimensions|useSafeAreaFrame|initialWindowMetrics|innerWidth|innerHeight|outerWidth|outerHeight|clientWidth|clientHeight|availWidth|availHeight|visualViewport|matchMedia|useMediaQuery)\b/,
    /addEventListener\(\s*['"`]resize/,
    /['"]react-responsive['"]/,
  ];
  return reads.some((r) => r.test(code))
    ? [{ rule: 'device-shape', path: f.path, message: 'reads the window size outside the layout seam; use <Screen> or useLayout()' }]
    : [];
}

/**
 * Rule 9's typographic half (fit-and-finish review, round 1): every text size in the learner app and the UI kit comes
 * from the `type` scale in @skillrx/tokens. A raw number drifts: the app had 20 sizes before this rule.
 */
export function typeScale(f: SourceFile): Violation[] {
  if (!/^(apps\/learner|packages\/ui)\/.+\.tsx?$/.test(f.path) || isTest(f.path)) return [];
  const code = stripComments(f.text);
  const n = code.match(/\bfontSize:\s*\d/g)?.length ?? 0;
  return n ? [{ rule: 'type-scale', path: f.path, message: `${n} raw fontSize value(s); use type.<step>.size from @skillrx/tokens` }] : [];
}

/** Rule 6: migrations are generated, never hand-edited — every SQL file must be listed in the drizzle journal (one allowlisted exception, below). */
export function migrationsJournal(files: SourceFile[]): Violation[] {
  const journal = files.find((f) => f.path === 'packages/db/drizzle/meta/_journal.json');
  const sql = files.filter((f) => /^packages\/db\/drizzle\/[^/]+\.sql$/.test(f.path));
  if (!journal) return sql.length ? [{ rule: 'migrations', path: 'packages/db/drizzle', message: 'SQL without a drizzle journal' }] : [];
  const tags = new Set((JSON.parse(journal.text) as { entries: { tag: string }[] }).entries.map((e) => e.tag));
  const out = sql
    .filter((f) => !tags.has(f.path.replace(/^.*\//, '').replace(/\.sql$/, '')))
    .map((f) => ({ rule: 'migrations', path: f.path, message: 'migration not in the drizzle journal (hand-written?)' }));
  // Checksums are written by `db:generate` right after drizzle-kit; an edited SQL file no longer matches.
  const sums = files.find((f) => f.path === 'packages/db/drizzle/checksums.json');
  const recorded = sums ? (JSON.parse(sums.text) as Record<string, string>) : {};
  for (const f of sql) {
    const name = f.path.replace(/^.*\//, '');
    if (recorded[name] !== sha256(f.text))
      out.push({ rule: 'migrations', path: f.path, message: 'SQL does not match its generated checksum (edited by hand?)' });
  }
  return [...out, ...customMigrations(files, sql)];
}

/**
 * The one sanctioned exception to "generated, never hand-written" (ADR-0014): drizzle-kit cannot emit `CREATE
 * EXTENSION`, so an extension is enabled by a drizzle custom migration whose ENTIRE text is one allowlisted statement.
 * A custom migration is one whose schema snapshot equals the one before it (drizzle wrote no change); any other text
 * in such a file fails, and so does an extension statement anywhere outside one.
 */
export const ALLOWED_CUSTOM_MIGRATIONS = new Set(['CREATE EXTENSION IF NOT EXISTS vector;']);

/** JSON with object keys sorted, so two snapshots compare by content, not by the order drizzle wrote them in. */
const canonical = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(canonical).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(',')}}` : JSON.stringify(v);

function customMigrations(files: SourceFile[], sql: SourceFile[]): Violation[] {
  const snapshot = (n: number): string | null => {
    const f = files.find((x) => x.path === `packages/db/drizzle/meta/${String(n).padStart(4, '0')}_snapshot.json`);
    if (!f) return null;
    const { id: _id, prevId: _prev, ...rest } = JSON.parse(f.text) as Record<string, unknown>;
    return canonical(rest);
  };
  const out: Violation[] = [];
  const snapshots = files.some((x) => x.path.endsWith('_snapshot.json'));
  for (const f of sql) {
    const n = Number(f.path.replace(/^.*\//, '').slice(0, 4));
    const body = f.text.trim();
    // Comments cannot hide a statement from the extension check: `CREATE/**/EXTENSION` reads as CREATE EXTENSION.
    const bare = body.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--.*$/gm, ' ');
    if (snapshot(n) === null) {
      if (!snapshots) continue; // a set of files with no drizzle meta at all (a unit test): nothing to compare
      // Deleting a snapshot would make any migration look generated, or custom: every migration keeps its own.
      out.push({ rule: 'migrations', path: f.path, message: 'every migration keeps its drizzle snapshot (packages/db/drizzle/meta)' });
      continue;
    }
    const custom = n > 0 && snapshot(n) === snapshot(n - 1);
    if (custom && !ALLOWED_CUSTOM_MIGRATIONS.has(body))
      out.push({ rule: 'migrations', path: f.path, message: 'a custom (hand-written) migration may only be an allowlisted CREATE EXTENSION (ADR-0014)' });
    if (!custom && /create\s+extension/i.test(bare))
      out.push({ rule: 'migrations', path: f.path, message: 'CREATE EXTENSION belongs in its own custom migration (ADR-0014)' });
  }
  return out;
}

export const sha256 = (text: string): string => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');

export function resolveRel(fromPath: string, spec: string): string {
  const parts = fromPath.split('/').slice(0, -1);
  for (const seg of spec.split('/')) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}

export const PER_FILE_RULES = [fileSize, componentBudget, controllerRoutes, vendors, crossContext, layering, deviceShape, typeScale, copyWords];

export function checkAll(files: SourceFile[]): Violation[] {
  // Per-file rules apply to source, not to drizzle's generated snapshots (exactly `NNNN_snapshot.json` in the db
  // package); the migration rule reads them. The journal is not a snapshot: only the size rule leaves it out (ADR-0029).
  const snapshot = (f: SourceFile) => /^packages\/db\/drizzle\/meta\/\d{4}_snapshot\.json$/.test(f.path);
  const all = [...files.filter((f) => !snapshot(f)).flatMap((f) => PER_FILE_RULES.flatMap((r) => r(f))), ...migrationsJournal(files)];
  return all.filter((v) => !ALLOWLIST.some((a) => a.rule === v.rule && a.path === v.path));
}
