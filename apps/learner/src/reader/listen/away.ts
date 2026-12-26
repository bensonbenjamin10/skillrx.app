/** The part of React Native's `AppState` this reads. */
export interface AppVisibility {
  currentState: string | null | undefined;
  addEventListener(type: 'change', to: (state: 'active' | 'background' | 'inactive' | 'unknown' | 'extension') => void): { remove: () => void };
}
interface Voice {
  setAway: (on: boolean) => void;
}

/**
 * Tells Listen's voice and Rx's clips when the app goes out of sight and when it is back, from the state it is in now (a
 * note may open just after the phone was locked). Only `background` counts: on iPhone `inactive` is also a glance at the
 * notifications. The voice is told first: a clip cut short lets its caller go on, and the voice must already refuse to.
 */
export function quietWhenAway(app: AppVisibility, engine: Voice, sayer: Voice): () => void {
  const tell = (state: string | null | undefined) => {
    engine.setAway(state === 'background');
    sayer.setAway(state === 'background');
  };
  tell(app.currentState);
  const sub = app.addEventListener('change', tell);
  return () => sub.remove();
}
