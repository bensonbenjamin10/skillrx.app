/**
 * The CI-enforced rules of CLAUDE.md §3, as pure functions over (path, text) so they can be tested with fixtures.
 * A rule that blocks you is changed by an ADR, never by an exception here. The allowlist below is shrink-only.
 */

export interface SourceFile {
  /** repo-relative, forward slashes */
  path: string;
  text: string;
}

export interface Violation {
  rule: string;
  path: string;
  message: string;
}

/** Shrink-only. Each entry names the rule, the file and the reason. Empty is the goal. */
export const ALLOWLIST: ReadonlyArray<{ rule: string; path: string; reason: string }> = [];

const lineCount = (text: string): number => text.split('\n').length - (text.endsWith('\n') ? 1 : 0);

/** Rule 4: any file ≤ 400 lines. */
export function fileSize(f: SourceFile): Violation[] {
  const n = lineCount(f.text);
  return n > 400 ? [{ rule: 'size', path: f.path, message: `${n} lines (max 400)` }] : [];
}

const isComponentFile = (p: string): boolean =>
  p.endsWith('.tsx') && /^(apps\/(learner|console)|packages\/ui)\//.test(p) && !/\.test\.tsx$/.test(p);

/** Rule 4: React component file ≤ 300 lines, one exported component per file. */
export function componentBudget(f: SourceFile): Violation[] {
  if (!isComponentFile(f.path)) return [];
  const out: Violation[] = [];
  const n = lineCount(f.text);
  if (n > 300) out.push({ rule: 'component-size', path: f.path, message: `${n} lines (max 300 for a component file)` });
  const exported = f.text.match(/^export\s+(default\s+)?(function|const)\s+[A-Z][A-Za-z0-9]*/gm) ?? [];
  if (exported.length > 1)
    out.push({ rule: 'one-component', path: f.path, message: `${exported.length} exported components (max 1)` });
  return out;
}

/** Rule 4: a controller has at most 10 routes. */
export function controllerRoutes(f: SourceFile): Violation[] {
  if (!f.path.endsWith('.controller.ts')) return [];
  const routes = f.text.match(/@(Get|Post|Put|Patch|Delete|Head|Options|All)\(/g) ?? [];
  return routes.length > 10
    ? [{ rule: 'controller-routes', path: f.path, message: `${routes.length} routes (max 10)` }]
    : [];
}

/** Packages that are database clients or vendor SDKs. */
const DB_CLIENTS = ['drizzle-orm', 'postgres', 'pg', '@neondatabase/serverless'];
const VENDOR_SDKS = [
  'twilio', '@google/genai', '@google/generative-ai', 'react-native-purchases', '@revenuecat/purchases-js',
  '@aws-sdk/client-s3', 'expo-server-sdk', '@cloudflare/realtimekit', '@cloudflare/realtimekit-react-native',
];
/** Vendor hostnames that must not appear in code outside an adapter. */
const VENDOR_HOSTS = ['verify.twilio.com', 'api.twilio.com', 'generativelanguage.googleapis.com', 'api.revenuecat.com', 'r2.cloudflarestorage.com', 'exp.host'];

const importsOf = (text: string): string[] => {
  const out: string[] = [];
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)|^import\s*['"]([^'"]+)['"]/gm;
  for (const m of text.matchAll(re)) out.push((m[1] ?? m[2] ?? m[3] ?? m[4])!);
  return out;
};
const pkgOf = (spec: string): string => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]!);

const isAdapter = (p: string): boolean => /^services\/core\/src\/adapters\//.test(p);
const isRepository = (p: string): boolean => /\.repository\.ts$/.test(p) && p.startsWith('services/core/src/');
const isDbPackage = (p: string): boolean => p.startsWith('packages/db/');
const isTest = (p: string): boolean => /\.(test|spec|integration\.test)\.tsx?$/.test(p) || /\/test\//.test(p);

/** Rule 2: no DB client or vendor SDK outside a repository, adapter, or packages/db. */
export function vendors(f: SourceFile): Violation[] {
  if (f.path.startsWith('tools/')) return [];
  const out: Violation[] = [];
  for (const spec of importsOf(f.text)) {
    const pkg = pkgOf(spec);
    if (DB_CLIENTS.includes(pkg) && !(isRepository(f.path) || isAdapter(f.path) || isDbPackage(f.path) || isTest(f.path)))
      out.push({ rule: 'vendors', path: f.path, message: `DB client "${pkg}" outside a repository or adapter` });
    if (VENDOR_SDKS.includes(pkg) && !isAdapter(f.path))
      out.push({ rule: 'vendors', path: f.path, message: `vendor SDK "${pkg}" outside services/core/src/adapters/<vendor>` });
  }
  if (!isAdapter(f.path) && !isTest(f.path))
    for (const host of VENDOR_HOSTS)
      if (f.text.includes(host)) out.push({ rule: 'vendors', path: f.path, message: `vendor URL "${host}" outside an adapter` });
  return out;
}

const MODULE_RE = /^services\/core\/src\/modules\/([a-z-]+)\/(.*)$/;

/**
 * Rule 3: no cross-context imports. A context may import another context only through its public entry
 * `modules/<other>/index.ts`, which exports the service and contract types.
 */
export function crossContext(f: SourceFile): Violation[] {
  const m = MODULE_RE.exec(f.path);
  if (!m) return [];
  const own = m[1]!;
  const out: Violation[] = [];
  for (const spec of importsOf(f.text)) {
    if (!spec.startsWith('.')) continue;
    const resolved = resolveRel(f.path, spec);
    const t = MODULE_RE.exec(resolved);
    if (!t || t[1] === own) continue;
    const rest = t[2]!.replace(/\.(ts|js)$/, '');
    if (rest !== 'index' && rest !== '')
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
  if (!from) return [];
  const out: Violation[] = [];
  for (const spec of importsOf(f.text)) {
    if (from === 'domain' && !spec.startsWith('.') && !spec.startsWith('@skillrx/contracts'))
      out.push({ rule: 'layering', path: f.path, message: `domain imports "${spec}"; domain imports nothing outward` });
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
export function deviceShape(f: SourceFile): Violation[] {
  if (!/^(apps\/learner|packages\/ui)\//.test(f.path) || isTest(f.path)) return [];
  if (f.path === 'packages/ui/src/layout.ts') return [];
  return /Dimensions\.get\(/.test(f.text)
    ? [{ rule: 'device-shape', path: f.path, message: 'Dimensions.get() outside the layout seam (packages/ui/src/layout.ts)' }]
    : [];
}

/** Rule 6: migrations are generated, never hand-edited — every SQL file must be listed in the drizzle journal. */
export function migrationsJournal(files: SourceFile[]): Violation[] {
  const journal = files.find((f) => f.path === 'packages/db/drizzle/meta/_journal.json');
  const sql = files.filter((f) => /^packages\/db\/drizzle\/[^/]+\.sql$/.test(f.path));
  if (!journal) return sql.length ? [{ rule: 'migrations', path: 'packages/db/drizzle', message: 'SQL without a drizzle journal' }] : [];
  const tags = new Set((JSON.parse(journal.text) as { entries: { tag: string }[] }).entries.map((e) => e.tag));
  return sql
    .filter((f) => !tags.has(f.path.replace(/^.*\//, '').replace(/\.sql$/, '')))
    .map((f) => ({ rule: 'migrations', path: f.path, message: 'migration not in the drizzle journal (hand-written?)' }));
}

export function resolveRel(fromPath: string, spec: string): string {
  const parts = fromPath.split('/').slice(0, -1);
  for (const seg of spec.split('/')) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}

export const PER_FILE_RULES = [fileSize, componentBudget, controllerRoutes, vendors, crossContext, layering, deviceShape];

export function checkAll(files: SourceFile[]): Violation[] {
  const all = [...files.flatMap((f) => PER_FILE_RULES.flatMap((r) => r(f))), ...migrationsJournal(files)];
  return all.filter((v) => !ALLOWLIST.some((a) => a.rule === v.rule && a.path === v.path));
}
