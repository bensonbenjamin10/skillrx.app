import { ApiCallError } from '@skillrx/api-client';
import type { SavedItem, SavedLabel } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { SaveTarget } from './model';
import { runSave, type SaveCalls, type SaveIds, type SaveRun } from './saveFlow';

const target: SaveTarget = { topic: { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin' }, block: 'p3', section: { id: 'h3', title: 'When to treat blind' } };
const night: SavedLabel = { id: 'night', name: 'Night before', colour: 'purple' };
const item = (over: Partial<SavedItem> = {}): SavedItem => ({
  id: 'item-1', kind: 'section', topic: target.topic, anchor: 'h3', fromBlock: 'p3', title: 'When to treat blind', line: null, labelId: null, savedAt: '2026-12-14T10:00:00.000Z', state: 'ok', standing: null, ...over,
});
const err = (code: ConstructorParameters<typeof ApiCallError>[0], paths: string[] = []) => new ApiCallError(code, code, 400, null, paths.map((path) => ({ path, message: path })));

/** A server that answers as told and writes down what it was sent. */
function server(over: Partial<SaveCalls> = {}) {
  const sent: string[] = [];
  const calls: SaveCalls = {
    newLabel: async (body) => {
      sent.push(`label ${body.id} ${body.name} ${body.colour}`);
      return (over.newLabel ?? (async (b) => ({ label: { id: b.id, name: b.name, colour: b.colour } })))(body);
    },
    save: async (id, body) => {
      sent.push(`save ${id} under ${body.labelId} "${body.line ?? ''}"`);
      return (over.save ?? (async (_id, b) => ({ item: item({ id, labelId: b.labelId, line: b.line }) })))(id, body);
    },
    change: async (id, body) => {
      sent.push(`change ${id} under ${body.labelId} "${body.line ?? ''}"`);
      return (over.change ?? (async (i, b) => ({ item: item({ id: i, labelId: b.labelId, line: b.line }) })))(id, body);
    },
  };
  return { calls, sent };
}
function run(calls: SaveCalls, over: Partial<SaveRun> = {}, ids: SaveIds = { save: 'save-1', labels: new Map() }) {
  let n = 0;
  const made: SavedLabel[] = [];
  const end = runSave({ calls, ids, newId: () => `new-${++n}`, target, item: null, under: { id: null, make: null }, line: '', labels: [], open: () => true, onLabel: (l) => made.push(l), ...over });
  return { end, ids, made };
}

describe('one press of Save', () => {
  it('saves under a label the doctor has, with one call', async () => {
    const s = server();
    const { end } = run(s.calls, { under: { id: 'night', make: null }, labels: [night], line: ' steroids now ' });
    expect(await end).toEqual({ end: 'saved', item: item({ id: 'save-1', labelId: 'night', line: 'steroids now' }), label: night, was: 'new' });
    expect(s.sent).toEqual(['save save-1 under night "steroids now"']);
  });
  it('makes the label first, then saves under it, and says which label it is', async () => {
    const s = server();
    const { end, made } = run(s.calls, { under: { id: null, make: { name: 'Viva', colour: 'amber' } }, labels: [night] });
    const viva = { id: 'new-1', name: 'Viva', colour: 'amber' };
    expect(await end).toMatchObject({ end: 'saved', label: viva, was: 'new' });
    expect(s.sent).toEqual(['label new-1 Viva amber', 'save save-1 under new-1 ""']);
    expect(made).toEqual([viva]);
  });
  it('changes a section saved already, and never saves it a second time', async () => {
    const s = server();
    const { end } = run(s.calls, { item: item({ labelId: 'night' }), under: { id: null, make: null }, labels: [night] });
    expect(await end).toMatchObject({ end: 'saved', label: null, was: 'changed' });
    expect(s.sent).toEqual(['change item-1 under null ""']);
  });
  it('keeps the label when the save then fails, and "Try again" replays both calls by their ids', async () => {
    let fail = true;
    const s = server({
      save: async (id, b) => {
        if (fail) throw err('NETWORK');
        return { item: item({ id, labelId: b.labelId }) };
      },
    });
    const under = { id: null, make: { name: 'Viva', colour: 'amber' as const } };
    const first = run(s.calls, { under });
    expect(await first.end).toEqual({ end: 'failed', fault: 'fault' });
    expect(first.made).toHaveLength(1);
    fail = false;
    // The sheet now has the label as a chip, but a replay with the same name sends the same id.
    const again = run(s.calls, { under }, first.ids);
    expect(await again.end).toMatchObject({ end: 'saved' });
    expect(s.sent).toEqual(['label new-1 Viva amber', 'save save-1 under new-1 ""', 'label new-1 Viva amber', 'save save-1 under new-1 ""']);
  });
  it('lets go of a new label’s id the server says was used, and of that name’s only', async () => {
    const s = server({
      newLabel: async () => {
        throw err('CONFLICT');
      },
    });
    const ids: SaveIds = { save: 'save-1', labels: new Map([['ward round', 'kept']]) };
    const { end } = run(s.calls, { under: { id: null, make: { name: ' Viva ', colour: 'amber' } } }, ids);
    expect(await end).toEqual({ end: 'failed', fault: 'fault' });
    expect([...ids.labels]).toEqual([['ward round', 'kept']]);
    expect(s.sent).toEqual(['label new-1  Viva  amber']);
  });
  it('keeps a new label’s id after a failure with no answer', async () => {
    const s = server({
      newLabel: async () => {
        throw err('TIMEOUT');
      },
    });
    const { end, ids } = run(s.calls, { under: { id: null, make: { name: 'Viva', colour: 'amber' } } });
    expect(await end).toEqual({ end: 'failed', fault: 'fault' });
    expect(ids.labels.get('viva')).toBe('new-1');
  });
  it('says a fifth label was refused, and sends no save', async () => {
    const s = server({
      newLabel: async () => {
        throw err('LABEL_LIMIT');
      },
    });
    const { end } = run(s.calls, { under: { id: null, make: { name: 'Viva', colour: 'teal' } } });
    expect(await end).toEqual({ end: 'failed', fault: 'labels' });
    expect(s.sent).toHaveLength(1);
  });
  it('reads the server’s refusals of the save: the label deleted, the note changed, 300 saved, the item removed', async () => {
    const refused = async (code: Parameters<typeof err>[0], paths: string[], over: Partial<SaveRun> = {}) => {
      const fail = async () => {
        throw err(code, paths);
      };
      return (await run(server({ save: fail, change: fail }).calls, over).end) as { fault?: string };
    };
    expect((await refused('VALIDATION_FAILED', ['labelId'])).fault).toBe('labelGone');
    expect((await refused('VALIDATION_FAILED', ['block'])).fault).toBe('gone');
    expect((await refused('SAVED_LIMIT', [])).fault).toBe('limit');
    expect((await refused('NOT_FOUND', [], { item: item() })).fault).toBe('unsaved');
  });
  it('sends no save when the sheet was closed while its label was being made; the label stays the doctor’s', async () => {
    const s = server();
    let open = true;
    const { end, made } = run(s.calls, {
      under: { id: null, make: { name: 'Viva', colour: 'amber' } },
      open: () => open,
      onLabel: () => {
        open = false;
      },
    });
    expect(await end).toEqual({ end: 'stopped' });
    expect(s.sent).toEqual(['label new-1 Viva amber']);
    expect(made).toEqual([]);
  });
  it('counts the save’s own answer even if the sheet was closed meanwhile', async () => {
    const s = server();
    const { end } = run(s.calls, { under: { id: 'night', make: null }, labels: [night], open: () => false });
    expect(await end).toMatchObject({ end: 'saved', label: night });
  });
});
