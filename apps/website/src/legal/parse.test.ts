import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLegal } from './parse';

const app = (f: string) => readFileSync(resolve(__dirname, '../../../learner/public/legal', f), 'utf8');
const page = (body: string) => `<html><head><meta name="robots" content="noindex" /></head><body><main><h1>T</h1>${body}</main></body></html>`;

describe('reading the app’s legal pages', () => {
  it('reads both live pages whole: title, version line, every section with text', () => {
    for (const f of ['privacy.html', 'terms-2026-12-10.html', 'terms-2026-12-26.html']) {
      const d = parseLegal(app(f));
      expect(d, f).not.toBeNull();
      const h2 = (app(f).match(/<h2>/g) ?? []).length;
      expect(d!.sections).toHaveLength(h2);
      expect(d!.meta).toMatch(/THRISSUR MEDPG PRIVATE LIMITED/);
      expect(d!.noindex, f).toBe(false); // confirmed by Benson 17 Dec 2026 (R1-58): open to search
    }
    expect(parseLegal(app('terms-2026-12-10.html'))!.lead[0]!.kind).toBe('note');
  });

  it('refuses a page with anything it does not know, so nothing partial is ever shown', () => {
    expect(parseLegal(page('<h2>1. A</h2><p>ok</p>'))).not.toBeNull();
    expect(parseLegal(page('<h2>1. A</h2><p>ok</p><script>x()</script>'))).toBeNull();
    expect(parseLegal(page('<h2>1. A</h2><p onclick="x()">ok</p>'))).toBeNull();
    expect(parseLegal(page('<h2>1. A</h2><p><a href="javascript:x()">ok</a></p>'))).toBeNull();
    expect(parseLegal(page('<h2>1. A</h2><table></table>'))).toBeNull();
    expect(parseLegal(page('<h2>1. A</h2><p>cut off'))).toBeNull();
    expect(parseLegal(page('<h2>1. A</h2>'))).toBeNull();
    expect(parseLegal('<html><body><div id="root"></div></body></html>')).toBeNull();
  });

  it('keeps links to the site’s legal pages, mail and https only', () => {
    const d = parseLegal(page('<h2>1. A</h2><p><a href="/privacy">P</a> <a href="mailto:a@b.c">M</a> <a href="https://x.org/y">W</a></p>'))!;
    const p = d.sections[0]!.blocks[0]!;
    expect(p.kind === 'p' && p.children.filter((c) => typeof c !== 'string').map((c) => (c as { href: string }).href)).toEqual(['/privacy', 'mailto:a@b.c', 'https://x.org/y']);
    expect(parseLegal(page('<h2>1. A</h2><p><a href="http://x.org">W</a></p>'))).toBeNull();
  });
});

describe('the reader’s edges', () => {
  it('gives every section an id clear of the site’s own, and numbers repeats', () => {
    const d = parseLegal(page('<h2>1. Main</h2><p>a</p><h2>7. Main</h2><p>b</p>'))!;
    expect(d.sections.map((s) => s.id)).toEqual(['s-main', 's-main-2']);
  });

  it('refuses headings with markup, bad character references, and reads robots in any order', () => {
    expect(parseLegal(page('<h2 onclick="x()">A</h2><p>a</p>'))).toBeNull();
    expect(parseLegal(page('<h2>A<a href="/privacy">b</a></h2><p>a</p>'))).toBeNull();
    expect(parseLegal(page('<h2>A</h2><p>&#99999999;</p>'))).toBeNull();
    expect(parseLegal(page('<h2>A</h2><p>&#0;</p>'))).toBeNull();
    const html = '<html><head><meta content="noindex" name="robots"></head><body><main><h1>T</h1><h2>A</h2><p>a</p></main></body></html>';
    expect(parseLegal(html)!.noindex).toBe(true);
  });
});
