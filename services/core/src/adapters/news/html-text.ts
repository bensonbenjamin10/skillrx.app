const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', middot: '·', ge: '≥', le: '≤', reg: '®', trade: '™', deg: '°', micro: 'µ', plusmn: '±', times: '×', eacute: 'é' };

export const unescapeHtml = (s: string): string =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code: string) => {
    if (code[0] !== '#') return NAMED[code.toLowerCase()] ?? all;
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
  });

/** Parts of a page that hold no words of its own. */
const SKIPPED = new Set(['script', 'style', 'noscript', 'svg', 'template', 'head', 'nav', 'footer']);
const ENDS_LINE = /^\/(p|div|li|h[1-6]|tr|section|article)$/;

/**
 * The words of a page, blocks on their own lines. For reading and for looking quotes up: never shown as a page. It
 * walks the page once and looks for each kind of closing tag once from where it stands, so a page of a million tags
 * left open takes no longer than a tidy one.
 */
export function htmlText(html: string): string {
  // Lower case for the tags alone: a letter that grows in lower case would move every place after it.
  const low = html.replace(/[A-Z]+/g, (c) => c.toLowerCase());
  const closes = new Map<string, number>();
  const closeOf = (name: string, from: number): number => {
    const known = closes.get(name);
    if (known !== undefined && (known === -1 || known >= from)) return known;
    let at = low.indexOf(`</${name}`, from);
    // "</head" is not the end of "</header".
    while (at !== -1 && /[a-z0-9-]/.test(low[at + name.length + 2] ?? '')) at = low.indexOf(`</${name}`, at + 1);
    closes.set(name, at);
    return at;
  };
  const out: string[] = [];
  let at = 0;
  while (at < html.length) {
    const lt = html.indexOf('<', at);
    if (lt === -1) break;
    out.push(html.slice(at, lt));
    if (low.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      at = end === -1 ? html.length : end + 3;
      out.push(' ');
      continue;
    }
    const name = /^<([/!?]?[a-z][a-z0-9]*|!)/.exec(low.slice(lt, lt + 24))?.[1];
    const gt = name ? html.indexOf('>', lt) : -1;
    // A sign, not a tag: "MAP < 60".
    if (!name || gt === -1) {
      out.push('<');
      at = lt + 1;
      if (gt === -1 && name) {
        out.push(html.slice(at));
        at = html.length;
      }
      continue;
    }
    at = gt + 1;
    if (SKIPPED.has(name)) {
      const close = closeOf(name, at);
      if (close !== -1) {
        const end = html.indexOf('>', close);
        at = end === -1 ? html.length : end + 1;
      }
    }
    out.push(name === 'br' || ENDS_LINE.test(name) ? '\n' : name === '/td' || name === '/th' ? ' | ' : ' ');
  }
  out.push(html.slice(at));
  return tidy(unescapeHtml(out.join('')));
}

export const tidy = (s: string): string =>
  s
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** One line of plain words from a scrap of markup. */
export const oneLine = (s: string): string => htmlText(s).replace(/\s+/g, ' ').trim();

/** The inside of every `<name …>…</name>` in some XML or HTML, unparsed. Once no closing tag is left, it stops looking. */
export function inside(xml: string, name: string): string[] {
  const open = new RegExp(`<${name}(?:\\s[^<>]*)?>`, 'gi');
  const close = new RegExp(`</${name}>`, 'gi');
  const out: string[] = [];
  for (let m = open.exec(xml); m; m = open.exec(xml)) {
    close.lastIndex = open.lastIndex;
    const end = close.exec(xml);
    if (!end) break;
    out.push(xml.slice(open.lastIndex, end.index).replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1'));
    open.lastIndex = close.lastIndex;
  }
  return out;
}
