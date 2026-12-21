/**
 * The panel's head follows her: before the path exists it invites her to set it up; once her goal is in, the path is
 * there and the head says what is left. The panel stands beside the reminder (the first topic is the reader's own
 * screen), where a "set up" line read as if nothing had been saved.
 */
export function asideWords(current: number | null): { title: string; lede: string } {
  if (current === null || current < 2) return { title: 'Let’s set up your path.', lede: 'Two minutes, then your first topic. You can change any answer later.' };
  return { title: 'Your path is ready.', lede: 'One last step: when should Rx remind you?' };
}
