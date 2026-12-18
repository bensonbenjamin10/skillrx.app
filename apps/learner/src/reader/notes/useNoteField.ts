import { useCallback, useRef, useState } from 'react';
import { newAttemptId } from '../model';
import { attemptFor, NOTE_FAILED_LINE, NOTE_INVALID_LINE, NOTE_LIMIT_LINE, plainNote, type NoteAttempt } from './noteRows';
import type { NoteSent, SectionNotesList } from './useSectionNotes';

export interface NoteFieldState {
  value: string;
  /** Said under the field: why the last send was not kept. */
  line: string | null;
  sending: boolean;
  /** Her notes are listed: until then a note would be saved where it shows nowhere, so the field waits. */
  open: boolean;
  /** Her notes could not be listed: said over the field, with Try again. */
  listFailed: boolean;
  onRetryList: () => void;
  onChange: (text: string) => void;
  onSend: () => void;
}

const LINES: Record<Exclude<NoteSent, 'saved'>, string> = { limit: NOTE_LIMIT_LINE, invalid: NOTE_INVALID_LINE, failed: NOTE_FAILED_LINE };

/**
 * The field at the foot of My marks ("Note on <section in view>…", R1-158): a send writes a new note on the section in
 * view. Kept: the field empties and `onSaved` has the new note's id. Not kept: her words stay in the field with the
 * reason under it (the note's limit, words the server will not take, or "Couldn't save your note. Try again."), which
 * goes as she types again. A send again of the same words on the same section goes by the same id, so a reply that was
 * lost never makes a second note. `section`: the section in view as she sends.
 */
export function useNoteField(notes: Pick<SectionNotesList, 'create' | 'status' | 'refresh'>, section: string, onSaved: (id: string) => void): NoteFieldState {
  const [value, setValue] = useState('');
  const [line, setLine] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const attempt = useRef<NoteAttempt | null>(null);
  const open = notes.status === 'ready';
  const now = useRef({ value, section, sending, onSaved, open });
  now.current = { value, section, sending, onSaved, open };
  const onChange = useCallback((text: string) => {
    setValue(text);
    setLine(null);
  }, []);
  const onSend = useCallback(() => {
    const { value: typed, section: on, sending: busy, open: listed } = now.current;
    const text = plainNote(typed);
    if (busy || !listed || !text.trim()) return;
    const a = attemptFor(attempt.current, text, on, newAttemptId);
    attempt.current = a;
    setSending(true);
    setLine(null);
    void notes.create(a.id, on, text).then((r) => {
      setSending(false);
      if (r !== 'saved') return setLine(LINES[r]);
      attempt.current = null;
      setValue((v) => (v === typed ? '' : v));
      now.current.onSaved(a.id);
    });
  }, [notes]);
  const { refresh } = notes;
  const onRetryList = useCallback(() => refresh(), [refresh]);
  return { value, line, sending, open, listFailed: notes.status === 'failed', onRetryList, onChange, onSend };
}
