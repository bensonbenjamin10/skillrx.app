/**
 * Reads a legal page the learner app serves (apps/learner/public/legal/*.html) into plain data for the site's legal
 * layout (boards LegalWeb, LegalTablet, LegalUpright, LegalPhone). The app keeps the one copy of the text; the site only
 * lays it out. The reading is strict: any tag, attribute or link the layout does not know makes the whole page
 * unreadable (null), and the site then sends the visitor to the app's own page, so it never shows partial text.
 */
export type Inline = string | { tag: 'strong' | 'code' | 'em'; children: Inline[] } | { tag: 'a'; href: string; children: Inline[] };
export type Block =
  | { kind: 'p'; children: Inline[] }
  | { kind: 'ul'; items: Inline[][] }
  | { kind: 'note'; blocks: Block[] };
export interface LegalSection { id: string; heading: string; blocks: Block[] }
export interface LegalDoc {
  title: string;
  /** The page's version or date line, e.g. "Version 2026-12-10 · SkillRx is operated by …". */
  meta: string | null;
  /** Lines before the first section (an intro, a note). */
  lead: Block[];
  sections: LegalSection[];
  /** The app's page asks search engines to stay away (meta robots noindex). */
  noindex: boolean;
}

type Node = { tag: string; attrs: Record<string, string>; children: Node[] } | string;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = (s: string): string | null => {
  let bad = false;
  const out = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (_m, e: string) => {
    if (e[0] === '#') {
      const cp = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      if (!(cp > 0 && cp <= 0x10ffff) || (cp >= 0xd800 && cp <= 0xdfff)) { bad = true; return ''; }
      return String.fromCodePoint(cp);
    }
    const v = ENTITIES[e.toLowerCase()];
    if (v === undefined) bad = true;
    return v ?? '';
  });
  return bad ? null : out;
};

const VOID = new Set(['br']);
const KNOWN = new Set(['main', 'h1', 'h2', 'p', 'ul', 'li', 'a', 'strong', 'em', 'code', 'div', 'br']);

/** A tree of the <main> element, or null when it holds anything outside the small set the layout knows. */
function tree(html: string): Node[] | null {
  const start = html.search(/<main[\s>]/i);
  const end = html.search(/<\/main>/i);
  if (start < 0 || end < start) return null;
  const src = html.slice(start, end + '</main>'.length);
  const root: { tag: string; attrs: Record<string, string>; children: Node[] } = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-z0-9]+)\s*>|<([a-z0-9]+)((?:\s+[a-z-]+="[^"]*")*)\s*\/?>|([^<]+)/gi;
  let at = 0;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m.index !== at) return null;
    at = re.lastIndex;
    if (m[0].startsWith('<!--')) continue;
    const top = stack[stack.length - 1]!;
    if (m[4] !== undefined) {
      const text = decode(m[4]);
      if (text === null) return null;
      top.children.push(text);
    } else if (m[1]) {
      if (top.tag !== m[1].toLowerCase()) return null;
      stack.pop();
    } else {
      const tag = m[2]!.toLowerCase();
      if (!KNOWN.has(tag)) return null;
      const attrs: Record<string, string> = {};
      for (const a of m[3]!.matchAll(/([a-z-]+)="([^"]*)"/gi)) {
        const v = decode(a[2]!);
        if (v === null) return null;
        attrs[a[1]!.toLowerCase()] = v;
      }
      const el = { tag, attrs, children: [] as Node[] };
      top.children.push(el);
      if (!VOID.has(tag)) stack.push(el);
    }
  }
  if (at !== src.length || stack.length !== 1) return null;
  const main = root.children.find((n): n is Exclude<Node, string> => typeof n !== 'string' && n.tag === 'main');
  return main ? main.children : null;
}

const text = (nodes: Node[]): string => nodes.map((n) => (typeof n === 'string' ? n : text(n.children))).join('');
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const only = (attrs: Record<string, string>, allowed: string[]) => Object.keys(attrs).every((k) => allowed.includes(k));

/** Links stay on the site for its own legal pages; mail and web links pass; anything else makes the page unreadable. */
function link(href: string): string | null {
  if (/^mailto:[^\s<>"]+$/i.test(href) || /^https:\/\/[^\s<>"]+$/i.test(href)) return href;
  if (href === '/' || href === '/privacy' || /^\/terms\/\d{4}-\d{2}-\d{2}$/.test(href)) return href;
  return null;
}

function inline(nodes: Node[]): Inline[] | null {
  const out: Inline[] = [];
  for (const n of nodes) {
    if (typeof n === 'string') { out.push(n.replace(/\s+/g, ' ')); continue; }
    if (n.tag === 'br') { out.push(' '); continue; }
    const kids = inline(n.children);
    if (!kids) return null;
    if ((n.tag === 'strong' || n.tag === 'em' || n.tag === 'code') && only(n.attrs, [])) out.push({ tag: n.tag, children: kids });
    else if (n.tag === 'a' && only(n.attrs, ['href'])) {
      const href = link(n.attrs.href ?? '');
      if (!href) return null;
      out.push({ tag: 'a', href, children: kids });
    } else return null;
  }
  return out;
}

function block(n: Node): Block | 'skip' | null {
  if (typeof n === 'string') return n.trim() ? null : 'skip';
  if (n.tag === 'p' && only(n.attrs, ['class'])) {
    const kids = inline(n.children);
    return kids ? { kind: 'p', children: kids } : null;
  }
  if (n.tag === 'ul' && only(n.attrs, [])) {
    const items: Inline[][] = [];
    for (const li of n.children) {
      if (typeof li === 'string') { if (li.trim()) return null; continue; }
      if (li.tag !== 'li' || !only(li.attrs, [])) return null;
      const kids = inline(li.children);
      if (!kids) return null;
      items.push(kids);
    }
    return items.length ? { kind: 'ul', items } : null;
  }
  if (n.tag === 'div' && n.attrs.class === 'note' && only(n.attrs, ['class', 'role'])) {
    const blocks: Block[] = [];
    for (const c of n.children) {
      const b = block(c);
      if (b === null) return null;
      if (b !== 'skip') blocks.push(b);
    }
    return blocks.length ? { kind: 'note', blocks } : null;
  }
  return null;
}

/** "s-" keeps a section's id clear of the site's own (main, plan, try-rx); a repeated heading gets -2, -3. */
const slug = (heading: string, taken: Set<string>) => {
  const base = `s-${heading.toLowerCase().replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'}`;
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
};
/** Plain text only, with no attributes beyond the ones named: a heading or the version line holds nothing else. */
const plain = (n: Exclude<Node, string>, attrs: string[]): string | null =>
  only(n.attrs, attrs) && n.children.every((c) => typeof c === 'string') ? squash(text(n.children)) : null;

export function parseLegal(html: string): LegalDoc | null {
  const nodes = tree(html);
  if (!nodes) return null;
  let title: string | null = null;
  let meta: string | null = null;
  const lead: Block[] = [];
  const sections: LegalSection[] = [];
  const taken = new Set<string>();
  for (const n of nodes) {
    if (typeof n === 'string') { if (n.trim()) return null; continue; }
    if (n.tag === 'a' && /\bbrand\b/.test(n.attrs.class ?? '')) continue; // the app page's own "SkillRx" link
    if (n.tag === 'h1') {
      if (title !== null || sections.length) return null;
      title = plain(n, []);
      if (!title) return null;
      continue;
    }
    if (n.tag === 'p' && /\bmeta\b/.test(n.attrs.class ?? '') && meta === null && !sections.length) {
      meta = plain(n, ['class']);
      if (meta === null) return null;
      continue;
    }
    if (n.tag === 'h2') {
      const heading = plain(n, []);
      if (!heading || title === null) return null;
      sections.push({ id: slug(heading, taken), heading, blocks: [] });
      continue;
    }
    const b = block(n);
    if (b === null) return null;
    if (b === 'skip') continue;
    (sections.length ? sections[sections.length - 1]!.blocks : lead).push(b);
  }
  if (!title || !sections.length || sections.some((s) => !s.blocks.length)) return null;
  // Any order of attributes; a robots line inside a comment still counts, which only ever keeps a page out of search.
  const noindex = /<meta\b(?=[^>]*\bname="robots")(?=[^>]*\bcontent="[^"]*noindex)[^>]*>/i.test(html);
  return { title, meta, lead, sections, noindex };
}
