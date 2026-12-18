import type { WeeksSaid, WeeksSettingsBody } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { network } from '../../network/status';
import { useSession } from '../../session/context';
import { keepsText, withTurn } from './say';

export type SayState = { state: 'idle' } | { state: 'sending'; line: string } | { state: 'answered'; line: string; said: WeeksSaid } | { state: 'offline'; line: string };

/**
 * What she types in Plan with Rx (board PlanSayPhone; server `sayWeeks`): her line goes with her earlier lines in this
 * sheet and the proposal on screen (`draft`, after "Change what I said"); Rx answers what it read. Nothing is written:
 * a preview still waits for Apply. An answer to an older line is never shown over a newer one.
 */
export function useSay() {
  const { client } = useSession();
  const [text, setText] = useState('');
  const [s, setS] = useState<SayState>({ state: 'idle' });
  const turns = useRef<string[]>([]);
  const asked = useRef(0);
  // Her last line sent: put back in the box when the plan moved under it and she has to say it again.
  const lastSent = useRef('');
  const send = useCallback(
    (draft: WeeksSettingsBody | null) => {
      const line = text.trim();
      if (line.length < 2 || s.state === 'sending') return;
      if (!network.online()) return setS({ state: 'offline', line });
      const mine = ++asked.current;
      lastSent.current = line;
      setS({ state: 'sending', line });
      client.path
        .sayWeeks({ text: line, ...(draft ? { draft } : {}), ...(turns.current.length ? { turns: turns.current } : {}) })
        .then(({ said }) => {
          if (asked.current !== mine) return;
          // A line Rx did not read (busy, unavailable) is not one of the turns: she sends it again.
          if (!keepsText(said)) {
            turns.current = withTurn(turns.current, line);
            setText('');
          }
          setS({ state: 'answered', line, said });
        })
        .catch(() => asked.current === mine && setS(network.online() ? { state: 'answered', line, said: { kind: 'unavailable', line: 'Rx couldn’t read that just now. What you typed is kept.' } } : { state: 'offline', line }));
    },
    [client, text, s.state],
  );
  // Leaving the box drops any answer still on its way, so it can never move her later (review H1).
  const clear = useCallback(() => {
    asked.current += 1;
    setS({ state: 'idle' });
  }, []);
  const again = useCallback(() => {
    clear();
    setText(lastSent.current);
  }, [clear]);
  return { text, setText, say: s, send, clear, again, lastLine: lastSent.current || null };
}
