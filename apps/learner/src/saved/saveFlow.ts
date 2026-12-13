import { ApiCallError } from '@skillrx/api-client';
import type { SavedItem, SavedLabel, SavedLabelColour, SaveItemBody } from '@skillrx/contracts';
import { nameKey, saveBody, saveFault, type SaveFault, type SaveTarget } from './model';

/** The calls a save makes (the typed client's, as `useSaveSheet` passes them). */
export interface SaveCalls {
  newLabel: (body: { id: string; name: string; colour: SavedLabelColour }) => Promise<{ label: SavedLabel }>;
  save: (id: string, body: SaveItemBody) => Promise<{ item: SavedItem }>;
  change: (id: string, body: { labelId: string | null; line: string | null }) => Promise<{ item: SavedItem }>;
}

/** Ids of one sheet's calls, kept for a replay: the save, and the label made for each name (`nameKey`). */
export interface SaveIds {
  save: string;
  labels: Map<string, string>;
}

export interface SaveRun {
  calls: SaveCalls;
  ids: SaveIds;
  newId: () => string;
  target: SaveTarget;
  /** The section as it is saved already (the save is a change); null: a new save. */
  item: SavedItem | null;
  /** The label the save goes under (`saveLabel`): one the doctor has, or one to make first. */
  under: { id: string | null; make: { name: string; colour: SavedLabelColour } | null };
  line: string;
  labels: readonly SavedLabel[];
  /** Whether the sheet this save began in is still the one open. */
  open: () => boolean;
  /** The label was made: it is the doctor's from here, whatever the save then does. */
  onLabel: (label: SavedLabel) => void;
}

/**
 * How a save ended. `stopped`: the doctor closed the sheet while its label was being made, so nothing was saved (the
 * label stays theirs). `failed`: `fault` as the sheet says it.
 */
export type SaveEnd = { end: 'saved'; item: SavedItem; label: SavedLabel | null; was: 'new' | 'changed' } | { end: 'stopped' } | { end: 'failed'; fault: SaveFault };

const codeOf = (e: unknown) => (e instanceof ApiCallError ? e.code : 'BAD_RESPONSE');
const fieldsOf = (e: unknown) => (e instanceof ApiCallError ? e.issues.map((i) => i.path) : []);

/**
 * One press of Save (rules 1 to 12 of the pill's Save and Highlight spec): the label is made first when a suggestion
 * is chosen or a new name is typed, then the section is saved, or its label and line changed. Each call keeps its id
 * in `ids`, so "Try again" is a replay and never a second save or a second label. A label's id that the server says
 * was used is let go of, and the next try makes a new one. A sheet closed while the label is made sends no save:
 * closing is "Close without saving". Once the save itself is sent its answer counts, open or closed.
 */
export async function runSave({ calls, ids, newId, target, item, under, line, labels, open, onLabel }: SaveRun): Promise<SaveEnd> {
  let step: 'label' | 'save' | 'change' = under.make ? 'label' : item ? 'change' : 'save';
  let mine = labels;
  try {
    let labelId = under.id;
    if (under.make) {
      const key = nameKey(under.make.name);
      labelId = ids.labels.get(key) ?? newId();
      ids.labels.set(key, labelId);
      const { label } = await calls.newLabel({ id: labelId, ...under.make });
      mine = [...mine.filter((l) => l.id !== label.id), label];
      onLabel(label);
      if (!open()) return { end: 'stopped' };
      step = item ? 'change' : 'save';
    }
    const body = saveBody(target, labelId, line);
    const { item: kept } = item ? await calls.change(item.id, { labelId: body.labelId, line: body.line }) : await calls.save(ids.save, body);
    return { end: 'saved', item: kept, label: mine.find((l) => l.id === kept.labelId) ?? null, was: item ? 'changed' : 'new' };
  } catch (e) {
    const code = codeOf(e);
    if (under.make && step === 'label' && code === 'CONFLICT') ids.labels.delete(nameKey(under.make.name));
    return { end: 'failed', fault: saveFault(code, step, fieldsOf(e)) };
  }
}
