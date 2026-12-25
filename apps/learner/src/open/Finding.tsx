import { useEffect, useState } from 'react';
import { MOOD } from './moods';
import { OpenFrame } from './OpenFrame';

/** Longer than this and she is told something is on its way. */
const SLOW_MS = 1200;

/** The app is finding out who is here, or where she stopped: the notes and the mark, and on a slow line a word from Rx. */
export function Finding() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(t);
  }, []);
  return <OpenFrame mood={MOOD.signIn} say={slow ? { line: 'One moment. I’m finding your place.' } : null} />;
}
