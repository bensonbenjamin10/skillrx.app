import { ApiCallError } from '@skillrx/api-client';
import type { NoteReportWhat } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import type { NoteToastLine } from '../NoteToast';
import { sameTarget, withDraft, withoutDraft, type ReportDraft } from './draft';
import { draftStore } from './draftStore';
import { faultOf, type ReportFault } from './words';

const KEEP_MS = 400;

/** The report being written: what it is about, in the reader's words, and where its last send stands. */
export interface OpenReport extends ReportDraft {
  /** "This question: Which organism…", "This section: How a vegetation forms". */
  about: string;
  sending: boolean;
  fault: ReportFault | null;
}

/** A question's report, as its link shows it: none yet, one that failed after she closed it, kept (with Undo while this note stays open), or an Undo that did not go through. */
export interface QuestionReport {
  state: 'none' | 'notSent' | 'kept' | 'undoing' | 'notUndone';
  /** Being written now. */
  writing: boolean;
  onReport: () => void;
  onUndo: (() => void) | null;
}

interface Kept {
  /** The report's id, to undo it; null for one made before this visit. */
  id: string | null;
  state: Exclude<QuestionReport['state'], 'none'>;
}

interface Args {
  slug: string;
  version: number;
  /** The questions she had reported when the note opened. */
  reported: readonly string[];
  /** The note's own toast slot, for a report made from Contents. */
  say: (line: NoteToastLine | null) => void;
}

/**
 * "Report an error" in the open note (R1-270): one report at a time, about a question or about where she is reading.
 * What she picked and typed is kept on the device until it is sent, so closing it, or the note, loses nothing.
 */
export function useReport({ slug, version, reported, say }: Args) {
  const { client, doctor } = useSession();
  const doctorId = doctor?.id ?? null;
  const [open, setOpen] = useState<OpenReport | null>(null);
  const [kept, setKept] = useState<Record<string, Kept>>(() => Object.fromEntries(reported.map((id) => [id, { id: null, state: 'kept' as const }])));
  const now = useRef(open);
  now.current = open;
  const alive = useRef(true);
  /** Sends on their way by report id, and the ids that went through: one that fails late says nothing of a report that was kept. */
  const sends = useRef({ going: new Map<string, number>(), through: new Set<string>() });

  const keep = useCallback((d: OpenReport) => void (doctorId && draftStore.update(doctorId, (all) => withDraft(all, { id: d.id, slug: d.slug, target: d.target, what: d.what, words: d.words }))), [doctorId]);
  // Kept shortly after she stops typing, and at once as the report closes or the note is left.
  const what = open?.what;
  const words = open?.words;
  useEffect(() => {
    if (what === undefined) return;
    const id = setTimeout(() => now.current && keep(now.current), KEEP_MS);
    return () => clearTimeout(id);
  }, [what, words, keep]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (now.current) keep(now.current);
    };
  }, [keep]);

  const start = useCallback(
    (target: ReportDraft['target'], about: string) => {
      const fresh: OpenReport = { id: newAttemptId(), slug, target, what: null, words: '', about, sending: false, fault: null };
      setOpen(fresh);
      say(null);
      setKept((all) => (all[target.id]?.state === 'notSent' ? Object.fromEntries(Object.entries(all).filter(([q]) => q !== target.id)) : all));
      if (!doctorId) return;
      void draftStore.load(doctorId).then((all) => {
        const d = all.find((x) => sameTarget(x, fresh));
        // What she has typed since it opened stands.
        if (d) setOpen((o) => (o?.id === fresh.id && !o.what && !o.words ? { ...o, ...d } : o));
      });
    },
    [slug, doctorId, say],
  );
  const close = useCallback(() => {
    if (now.current) keep(now.current);
    setOpen(null);
  }, [keep]);
  const edit = useCallback((change: { what: NoteReportWhat } | { words: string }) => setOpen((o) => o && !o.sending ? { ...o, ...change, fault: null } : o), []);

  const undoQuestion = useCallback(
    (qid: string, id: string) => {
      const put = (k: Kept | null) => setKept((all) => (k ? { ...all, [qid]: k } : Object.fromEntries(Object.entries(all).filter(([q]) => q !== qid))));
      put({ id, state: 'undoing' });
      client.noteReports.undo({ id }).then(() => put(null), () => put({ id, state: 'notUndone' }));
    },
    [client],
  );
  const undoPlace = useCallback(
    (id: string) => {
      say(null);
      client.noteReports.undo({ id }).catch(() => alive.current && say({ kind: 'amber', lead: 'Not undone.', text: 'Your report still stands.', action: { label: 'Try again', onPress: () => undoPlace(id) }, stays: true }));
    },
    [client, say],
  );

  const send = useCallback(() => {
    const r = now.current;
    if (!r?.what || r.sending) return;
    const mine = (o: OpenReport | null) => o?.id === r.id;
    const typed = r.words.trim();
    setOpen({ ...r, sending: true, fault: null });
    const { going, through } = sends.current;
    going.set(r.id, (going.get(r.id) ?? 0) + 1);
    const back = () => going.set(r.id, (going.get(r.id) ?? 1) - 1);
    client.noteReports.report({ id: r.id, slug, version, target: r.target, what: r.what, ...(typed ? { words: typed } : {}) }).then(
      ({ id }) => {
        back();
        if (through.has(r.id)) return;
        through.add(r.id);
        if (doctorId) void draftStore.update(doctorId, (all) => withoutDraft(all, r));
        // Before the report closes, so nothing keeps the draft again.
        if (mine(now.current)) now.current = null;
        setOpen((o) => (mine(o) ? null : o));
        if (r.target.kind === 'question') setKept((all) => ({ ...all, [r.target.id]: { id, state: 'kept' } }));
        else if (alive.current) say({ kind: 'toast', text: 'Reported. Thank you.', action: { label: 'Undo', onPress: () => undoPlace(id) } });
      },
      (e: unknown) => {
        back();
        if (through.has(r.id) || going.get(r.id)) return;
        keep(r);
        if (!mine(now.current) && alive.current) {
          // Closed while it was going: she thinks it went.
          if (r.target.kind === 'question') setKept((all) => ({ ...all, [r.target.id]: { id: null, state: 'notSent' } }));
          say({ kind: 'amber', lead: 'Not sent.', text: 'Your report is kept.', action: { label: 'Try again', onPress: () => start(r.target, r.about) }, stays: true });
        }
        setOpen((o) => (o && mine(o) ? { ...o, sending: false, fault: faultOf(e instanceof ApiCallError ? e.code : null) } : o));
      },
    );
  }, [client, slug, version, doctorId, keep, say, start, undoPlace]);

  const writingOn = open?.target.kind === 'question' ? open.target.id : null;
  const ofQuestion = useCallback(
    (qid: string, about: string): QuestionReport => {
      const k = kept[qid];
      const id = k?.id;
      return { state: k?.state ?? 'none', writing: writingOn === qid, onReport: () => start({ kind: 'question', id: qid }, about), onUndo: id ? () => undoQuestion(qid, id) : null };
    },
    [kept, writingOn, start, undoQuestion],
  );
  return { open, start, close, edit, send, ofQuestion };
}
