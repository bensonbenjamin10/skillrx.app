/**
 * One way out of the note at a time. Leaving may have to wait a moment (`until`: a finish on its way): a second tap in
 * that moment is the same leaving, not one more step back, and nothing navigates once she has left another way (`gone`).
 */
export function leaveOnce() {
  let leaving = false;
  let left = false;
  return {
    here: () => void (left = false),
    gone: () => void (left = true),
    async go<T>(until: Promise<T> | null, then: (result: T | null) => void): Promise<void> {
      if (leaving) return;
      leaving = true;
      try {
        const result = until ? await until : null;
        if (!left) then(result);
      } finally {
        leaving = false;
      }
    },
  };
}
