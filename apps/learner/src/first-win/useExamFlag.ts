import { formatMonthYear } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import type { Flag } from '../open/OpenFlag';
import { useSession } from '../session/context';

/** The exam she is reading for, pinned to the notes. An extra: the win never waits for it, and does without it. */
export function useExamFlag(): Flag | null {
  const { client } = useSession();
  const [flag, setFlag] = useState<Flag | null>(null);
  useEffect(() => {
    let live = true;
    client.path.plan().then(
      ({ plan }) => live && setFlag(plan && plan.exam.date >= plan.date ? { exam: plan.exam.name, month: formatMonthYear(plan.exam.date) } : null),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [client]);
  return flag;
}
