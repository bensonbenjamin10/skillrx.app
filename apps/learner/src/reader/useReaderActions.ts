import type { Block, RxAnchor } from '@skillrx/contracts';
import { router } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';
import { createDispatcher, type Dispatcher } from '../actions/dispatcher';
import type { CheckPort, LitLabel, OverlayMark, ReaderSurface } from '../actions/surface';
import { newAttemptId } from './model';
import { kindOf } from './placeKind';
import { markKey } from './rx/noteMarks';
import type { NowPlaying } from './blocks/media/video/nowPlaying';

/** A view as a ref holds it. */
export type ViewNode = ComponentRef<typeof View>;

/** Where something is on screen now: its top edge in the window; null when it is not laid out. */
export type Measure = () => Promise<number | null>;

/** The top edge of a view in the window (the apps and the web measure alike). */
export function topOf(ref: RefObject<ViewNode | null>): Promise<number | null> {
  return new Promise((resolve) => {
    const node = ref.current;
    if (!node?.measureInWindow) return resolve(null);
    node.measureInWindow((_x, y, width, height) => resolve(width === 0 && height === 0 ? null : y));
  });
}

interface Args {
  slug: string;
  /** The blocks this doctor is shown, in order. */
  blocks: readonly Block[];
  ids: readonly string[];
  /** The last block the meter lets them read now (an index into `ids`); null: all of it. */
  readable: number | null;
  /** The block on the reading line. */
  current: string | null;
  /** The note's questions, by id. */
  questions: { has(id: string): boolean };
  scrollTo: (blockId: string) => void;
  scrollToY: (contentY: number) => void;
  /** The note's videos, as the play links in its text reach them. */
  video: { play: (link: { block: string; from: number; to: number }) => void; stop: (block: string) => void; playing: NowPlaying };
}

export interface ReaderActions {
  /** The one video that plays in this note. */
  playing: NowPlaying;
  dispatcher: Dispatcher;
  /** Rx's marks on the note's text, and the labels it has lit on its pictures: the overlay the note draws. */
  marks: readonly OverlayMark[];
  labels: readonly LitLabel[];
  noteRef: RefObject<ViewNode | null>;
  place: (key: string, measure: Measure | null) => void;
  /** Where "Check me" puts a question: Ask Rx sets it while its conversation is open. */
  checkPort: RefObject<CheckPort | null>;
}

/**
 * The reading view as actions see it (ADR-0009 §2): this note's dispatcher over the one `ReaderSurface` the reader
 * implements. A place is found among the blocks the doctor is shown and may read now; a scroll goes to the block, or,
 * when the place is one of Rx's marks that is on the page, to the mark itself; Rx's marks and the labels it lights are
 * kept here as the overlay the note draws; a video plays through the note's own play links; a check goes to Ask Rx's
 * conversation through `checkPort`. `noteRef` goes on the note's column, whose top is where the content starts.
 */
export function useReaderActions(args: Args): ReaderActions {
  const live = useRef(args);
  live.current = args;
  const [marks, setMarks] = useState<readonly OverlayMark[]>([]);
  const [labels, setLabels] = useState<readonly LitLabel[]>([]);
  const noteRef = useRef<ViewNode | null>(null);
  const checkPort = useRef<CheckPort | null>(null);
  const places = useRef(new Map<string, Measure>());
  /** A mark's number says where it is, while it is on the page. */
  const place = useCallback((key: string, measure: Measure | null) => void (measure ? places.current.set(key, measure) : places.current.delete(key)), []);

  const [dispatcher] = useState(() => {
    const scrollTo = (anchor: RxAnchor) => {
      const mark = places.current.get(markKey(anchor));
      if (!mark) return live.current.scrollTo(anchor.block);
      void Promise.all([topOf(noteRef), mark()]).then(([note, at]) => (note === null || at === null ? live.current.scrollTo(anchor.block) : live.current.scrollToY(at - note)));
    };
    const surface: ReaderSurface = {
      topic: () => live.current.slug,
      find: ({ block }) => {
        const { ids, readable } = live.current;
        const i = ids.indexOf(block);
        return i < 0 ? 'absent' : readable !== null && i > readable ? 'pastLimit' : 'here';
      },
      place: () => (live.current.current ? { block: live.current.current } : null),
      scrollTo,
      openNote: (topic, block) => {
        router.push({ pathname: '/topic/[slug]', params: { slug: topic, at: block } });
        return () => router.back();
      },
      drawMark: (mark) => setMarks((all) => [...all.filter((m) => m.id !== mark.id), mark]),
      clearMark: (id) => setMarks((all) => all.filter((m) => m.id !== id)),
      kind: (place) => kindOf(live.current.blocks, place),
      showLabel: (lit) => setLabels((all) => [...all.filter((l) => l.id !== lit.id), lit]),
      hideLabel: (id) => setLabels((all) => all.filter((l) => l.id !== id)),
      playRange: (block, from, to) => live.current.video.play({ block, from, to }),
      stopVideo: (block) => live.current.video.stop(block),
      hasQuestion: (id) => live.current.questions.has(id),
      openCheck: (check) => checkPort.current?.open(check),
      closeCheck: (id) => checkPort.current?.close(id),
    };
    return createDispatcher({ surface, now: Date.now, newId: newAttemptId });
  });
  return { dispatcher, marks, labels, noteRef, place, checkPort, playing: args.video.playing };
}
