import type { Block, TopicLearningState, TopicRead } from '@skillrx/contracts';
import { useState } from 'react';
import { LISTEN_ON } from './listen/flag';
import { listenOpenAt } from './listen/resume';
import { blockFor, placeShown, reachedShown } from './model';
import { laterOf } from './position';

/**
 * Where the note opens, worked out once: at a recall card (`openAt`) or at the listen place from Today's "Resume
 * listening" (UX U1), else at her saved place, on a block she sees (`placeShown`). `own`: opened elsewhere, her own place
 * (the later of where she was and the furthest she reached) is not moved back by reading around it; saving starts past
 * it. `headOf`: the heading straight over her saved place, so she opens on the section's name. `stopped`: "You stopped
 * here" is said, which it is not in a note she has finished.
 */
export function useOpening(topic: TopicRead, state: TopicLearningState, blocks: readonly Block[], ids: readonly string[], openAt: string | undefined, listenNow: 'play' | 'read' | undefined) {
  const [opening] = useState(() => {
    const opened = openAt ? blockFor(topic, openAt, ids) : listenNow && LISTEN_ON ? listenOpenAt(state.listening, ids) : null;
    const place = placeShown(topic.blocks, ids, state.position?.blockId ?? null);
    const furthest = reachedShown(topic.blocks, ids, state.furthestBlockId);
    const own = opened ? laterOf(ids, place, furthest) : null;
    const at = opened ?? place;
    const over = opened || !place ? undefined : blocks[ids.indexOf(place) - 1];
    const headOf = over?.type === 'heading' ? over.id : null;
    const head = blocks[ids.indexOf(headOf ?? place ?? '')];
    return { opened, own, furthest, saved: at ? { blockId: at } : null, headOf, stopped: !opened && !state.completedAt, onHeading: head?.type === 'heading' };
  });
  return opening;
}
