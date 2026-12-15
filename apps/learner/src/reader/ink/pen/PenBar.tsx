import { memo, useSyncExternalStore } from 'react';
import type { PenAct, PenMode } from './mode';
import { PenToolbar } from './PenToolbar';
import type { PenStore } from './store';

interface Props {
  mode: PenMode;
  act: (a: PenAct) => void;
  store: PenStore;
  compact: boolean;
}

/**
 * The pen's bar with its Undo and Redo, which follow the note's strokes: it alone redraws when she lifts the pen, not the
 * reader around it (review M2).
 */
export const PenBar = memo(function PenBar({ mode, act, store, compact }: Props) {
  const steps = useSyncExternalStore(store.subscribe, store.get);
  return <PenToolbar mode={mode} act={act} canUndo={steps.done.length > 0} canRedo={steps.undone.length > 0} onUndo={store.undo} onRedo={store.redo} compact={compact} />;
});
