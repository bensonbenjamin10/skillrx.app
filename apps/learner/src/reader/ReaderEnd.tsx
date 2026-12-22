import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { LimitEnd } from '../meter/LimitEnd';
import { NoteEnd } from './NoteEnd';
import type { NoteEnding } from './useNoteEnd';

interface Props {
  /** The note is cut at the limit after block `upTo` (-1: nothing open). */
  cut: boolean;
  upTo: number | null;
  resetsAt: string | null;
  /** At the limit, today's cards due; null while the count is still coming. */
  due: number | null;
  onPlans: () => void;
  ending: NoteEnding;
  /** Her way back to a check she missed; null: none. */
  onMissed: (() => void) | null;
  note: { slug: string; title: string; closed: boolean };
  /** Listen's end or limit card stands at the foot: it is the only end, and the reader's steps aside (U5, re-walk U2b). */
  away: boolean;
}

/**
 * The reader's own end of the note: where it stops at the limit, or how it went and what comes next. While Listen's
 * card stands it steps aside but keeps its room, so the page does not move when the card arrives (re-walk N1).
 */
export function ReaderEnd({ cut, upTo, resetsAt, due, onPlans, ending, onMissed, note, away }: Props) {
  return (
    <Reserved away={away}>
      {cut ? <LimitEnd nothingOpen={(upTo ?? -1) < 0} resetsAt={resetsAt} due={due} onPlans={onPlans} /> : <NoteEnd ending={ending} onMissed={onMissed} note={note} />}
    </Reserved>
  );
}

/** Its children, or, while away, an empty space of their last height: nothing in it to see, press or read. */
function Reserved({ away, children }: { away: boolean; children: ReactNode }) {
  const [height, setHeight] = useState(0);
  if (away) return <View style={{ height }} />;
  return <View onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>{children}</View>;
}
