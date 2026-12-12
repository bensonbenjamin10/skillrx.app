/**
 * The contact sheet: every picture, video and slot of one topic on one page, so a person (or a checking agent) LOOKS
 * at each picture before review, as Medico's notes SOP requires (Part A step 7). Pure: the caller supplies the topic
 * document and the picture files it found, keyed by sha256; this returns one self-contained HTML page.
 *
 * Pictures are matched by the sha256 of their bytes, so a re-saved or converted copy shows as missing.
 *
 * Each card shows the picture with its labels pinned where the reader will pin them, then the alt text, caption,
 * credit and source, and the flags a checker must act on: file missing, wrong size, needs Benson's permission
 * (ADR-0011), made with an image model (a clinician looks, ADR-0010), and an empty "checked" line.
 */
import { needsPermission } from '@skillrx/contracts';

export interface SheetFile {
  /** e.g. image/webp */
  mime: string;
  bytes: Uint8Array;
}

type Obj = Record<string, unknown>;
const MEDIA_TYPES = new Set(['image', 'labelled-image', 'video', 'active-lesson', 'media-slot']);

/** Every media block in reading order, wherever it sits in the document's block tree. */
export function mediaBlocks(doc: unknown): Obj[] {
  const out: Obj[] = [];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== 'object') return;
    const o = v as Obj;
    if (typeof o.type === 'string' && MEDIA_TYPES.has(o.type)) out.push(o);
    else Object.values(o).forEach(walk);
  };
  walk((doc as Obj | null)?.blocks);
  return out;
}

/** Width and height from a PNG, JPEG, WebP or GIF header; undefined for anything else. */
export function pictureSize(b: Uint8Array): { width: number; height: number } | undefined {
  const u16 = (i: number) => (b[i]! << 8) | b[i + 1]!;
  const le16 = (i: number) => b[i]! | (b[i + 1]! << 8);
  const le24 = (i: number) => b[i]! | (b[i + 1]! << 8) | (b[i + 2]! << 16);
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) return { width: (u16(16) << 16) | u16(18), height: (u16(20) << 16) | u16(22) };
  if (b.length > 10 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { width: le16(6), height: le16(8) };
  if (b.length > 30 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') {
    const kind = String.fromCharCode(...b.slice(12, 16));
    if (kind === 'VP8X') return { width: le24(24) + 1, height: le24(27) + 1 };
    if (kind === 'VP8L') {
      const bits = b[21]! | (b[22]! << 8) | (b[23]! << 16) | (b[24]! << 24);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (kind === 'VP8 ') return { width: le16(26) & 0x3fff, height: le16(28) & 0x3fff };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    let turned = false;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return undefined;
      const marker = b[i + 1]!;
      if (marker === 0xe1) turned ||= exifTurned(b, i + 4, u16(i + 2) - 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const width = u16(i + 7);
        const height = u16(i + 5);
        // The library stores a picture the way it is shown (EXIF orientations 5 to 8 swap width and height).
        return turned ? { width: height, height: width } : { width, height };
      }
      i += 2 + u16(i + 2);
    }
  }
  return undefined;
}

/** Whether a JPEG's EXIF segment (at `at`, `len` bytes) sets an orientation of 5 to 8, a quarter turn. */
function exifTurned(b: Uint8Array, at: number, len: number): boolean {
  if (len < 14 || String.fromCharCode(...b.slice(at, at + 4)) !== 'Exif') return false;
  const t = at + 6;
  const le = b[t] === 0x49;
  const r16 = (i: number) => (le ? b[i]! | (b[i + 1]! << 8) : (b[i]! << 8) | b[i + 1]!);
  const r32 = (i: number) => (le ? r16(i) + r16(i + 2) * 65536 : r16(i) * 65536 + r16(i + 2));
  const ifd = t + r32(t + 4);
  if (ifd + 2 > at + len) return false;
  const n = r16(ifd);
  for (let k = 0; k < n; k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > at + len) return false;
    if (r16(e) === 0x0112) return r16(e + 8) >= 5 && r16(e + 8) <= 8;
  }
  return false;
}

const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Rich text (spans) to plain words; a plain string passes through. */
export function plain(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(plain).join('');
  if (typeof v === 'object') {
    const o = v as Obj;
    if (typeof o.text === 'string') return o.text;
    return Object.values(o).map(plain).join(' ');
  }
  return String(v);
}

export interface Flag {
  level: 'stop' | 'look';
  text: string;
}

/** What a checker must act on for one block. `stop` blocks sign-off; `look` asks a person to look. */
export function flagsFor(block: Obj, file: SheetFile | undefined): Flag[] {
  const flags: Flag[] = [];
  const source = (block.source ?? {}) as Obj;
  if (block.type === 'media-slot') flags.push({ level: 'stop', text: 'Slot: no asset yet; sign-off refuses it' });
  if (block.type === 'image' || block.type === 'labelled-image') {
    const asset = (block.asset ?? {}) as Obj;
    if (!file) flags.push({ level: 'stop', text: 'Picture file not found: cannot be checked' });
    else {
      const size = pictureSize(file.bytes);
      if (!size) flags.push({ level: 'stop', text: 'Could not read the picture\'s size: the library takes JPEG, PNG or WebP' });
      else if (size.width !== asset.width || size.height !== asset.height) {
        flags.push({ level: 'stop', text: `File is ${size.width}×${size.height}; the block says ${String(asset.width)}×${String(asset.height)}` });
      }
    }
    if (!plain(block.caption) && !block.title) flags.push({ level: 'look', text: 'No caption: say in one line why it is here' });
  }
  if (typeof source.licence === 'string' && needsPermission(source.licence)) {
    flags.push({ level: 'look', text: `${source.licence}: needs Benson's permission (ADR-0011)` });
  }
  if (source.origin === 'generated') flags.push({ level: 'look', text: 'Made with an image model: a clinician looks (ADR-0010)' });
  return flags;
}

function pictureHtml(block: Obj, file: SheetFile | undefined): string {
  if (!file) return '<div class="none">No file</div>';
  const src = `data:${file.mime};base64,${Buffer.from(file.bytes).toString('base64')}`;
  const labels = Array.isArray(block.labels) ? (block.labels as Obj[]) : [];
  const pins = labels
    .map((l, i) => `<span class="pin" style="left:${Number(l.x) * 100}%;top:${Number(l.y) * 100}%">${i + 1}</span>`)
    .join('');
  return `<div class="pic"><img src="${src}" alt="${esc(block.alt)}">${pins}</div>`;
}

function cardHtml(block: Obj, n: number, files: ReadonlyMap<string, SheetFile>): string {
  const asset = (block.asset ?? {}) as Obj;
  const file = typeof asset.sha256 === 'string' ? files.get(asset.sha256) : undefined;
  const source = (block.source ?? {}) as Obj;
  const flags = flagsFor(block, file);
  const labels = Array.isArray(block.labels) ? (block.labels as Obj[]) : [];
  const row = (k: string, v: unknown) => (plain(v) ? `<dt>${k}</dt><dd>${esc(plain(v))}</dd>` : '');
  const body =
    block.type === 'media-slot'
      ? row('Wants', block.wants) + row('Brief', block.brief) + row('Teaches', block.teaches)
      : row('Title', block.title) + row('Kind', block.kind) + row('Alt', block.alt) + row('Caption', block.caption) +
        row('Credit', source.credit) + row('Origin', source.origin) + row('Licence', source.licence) +
        row('Redrawn from', source.redrawnFrom) + row('From', source.from) +
        (block.type === 'video' && typeof block.durationSec === 'number' ? row('Length', `${block.durationSec} s`) : '');
  const legend = labels.length
    ? `<ol class="labels">${labels.map((l) => `<li>${esc(l.text)}${l.card === false ? ' <i>(no card)</i>' : ''}</li>`).join('')}</ol>`
    : '';
  const flagList = flags.map((f) => `<li class="${f.level}">${esc(f.text)}</li>`).join('');
  const picture = block.type === 'image' || block.type === 'labelled-image' ? pictureHtml(block, file) : '';
  return (
    `<section class="card"><h2>${n}. ${esc(block.type)} <code>${esc(block.id)}</code></h2>${picture}${legend}` +
    `<dl>${body}</dl>${flagList ? `<ul class="flags">${flagList}</ul>` : ''}` +
    `<p class="check">Checked by ________ · Teaching point worked from the picture alone: yes / no · Note ________</p></section>`
  );
}

const STYLE = `body{font:14px/1.45 system-ui,sans-serif;margin:24px;color:#14213d}h1{font-size:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:16px}
.card{border:1px solid #ccd;border-radius:10px;padding:12px;break-inside:avoid}h2{font-size:15px;margin:0 0 8px}
.pic{position:relative}.pic img{width:100%;display:block;border-radius:6px}
.pin{position:absolute;transform:translate(-50%,-50%);background:#e85d4a;color:#fff;border:2px solid #fff;border-radius:50%;
min-width:22px;height:22px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}
.none{padding:40px;text-align:center;background:#fde8e6;border-radius:6px}dl{display:grid;grid-template-columns:auto 1fr;gap:2px 8px}
dt{color:#556;font-weight:600}dd{margin:0;overflow-wrap:anywhere}.flags{padding-left:18px}.stop{color:#b3261e;font-weight:700}
.look{color:#8a5a00}.check{color:#556;border-top:1px dashed #ccd;padding-top:6px}`;

/** One HTML page for the topic: a summary line, then a card per media block in reading order. */
export function renderContactSheet(doc: unknown, files: ReadonlyMap<string, SheetFile>): { html: string; stops: number; looks: number; blocks: number } {
  const blocks = mediaBlocks(doc);
  let stops = 0;
  let looks = 0;
  for (const b of blocks) {
    const sha = ((b.asset ?? {}) as Obj).sha256;
    for (const f of flagsFor(b, typeof sha === 'string' ? files.get(sha) : undefined)) {
      if (f.level === 'stop') stops++;
      else looks++;
    }
  }
  const topic = ((doc as Obj | null)?.topic ?? {}) as Obj;
  const html =
    `<!doctype html><html><head><meta charset="utf-8"><title>Contact sheet: ${esc(topic.title ?? topic.slug)}</title>` +
    `<style>${STYLE}</style></head><body><h1>Contact sheet: ${esc(topic.title ?? topic.slug)}</h1>` +
    `<p>${blocks.length} media blocks · ${stops} must be fixed · ${looks} to look at. Look at every picture: left and right, ` +
    `leader lines, a caption that claims more than the picture shows, text too small to read, a name burned into a scan.</p>` +
    `<div class="grid">${blocks.map((b, i) => cardHtml(b, i + 1, files)).join('')}</div></body></html>`;
  return { html, stops, looks, blocks: blocks.length };
}
