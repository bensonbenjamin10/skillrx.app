import { useCallback, useRef, useState } from 'react';
import { NOTE_FAILED_LINE, NOTE_LIMIT_LINE } from './noteRows';
import type { SectionNotesList } from './useSectionNotes';

export interface NoteFieldState {
  value: string;
  /** Said under the field: why the last send was not kept. */
  line: string | null;
  sending: boolean;
  onChange: (text: string) => void;
  onSend: () => void;
}

/**
 * The field at the foot of My marks ("Note on <section in view>…", R1-158): a send writes a new note on the section in
 * view. Kept: the field empties. Not kept: her words stay in the field with the reason under it (the note's limit, or
 * "Couldn't save your note. Try again"), which goes as she types again. `section`: the section in view as she sends.
 */
export function useNoteField(notes: Pick<SectionNotesList, 'create'>, section: string): NoteFieldState {
  const [value, setValue] = useState('');
  const [line, setLine] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const now = useRef({ value, section, sending });
  now.current = { value, section, sending };
  const onChange = useCallback((text: string) => {
    setValue(text);
    setLine(null);
  }, []);
  const onSend = useCallback(() => {
    const { value: text, section: on, sending: busy } = now.current;
    if (busy || !text.trim()) return;
    setSending(true);
    setLine(null);
    void notes.create(on, text).then((r) => {
      setSending(false);
      if (r === 'saved') setValue((v) => (v === text ? '' : v));
      else setLine(r === 'limit' ? NOTE_LIMIT_LINE : NOTE_FAILED_LINE);
    });
  }, [notes]);
  return { value, line, sending, onChange, onSend };
}
