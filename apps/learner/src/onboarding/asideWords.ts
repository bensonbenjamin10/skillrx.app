/**
 * The panel's head follows her: before the path exists it invites her to set it up; once her goal is in, the path is
 * there and the head says what is left (a "set up" line beside the first topic or the reminder reads as if nothing was
 * saved).
 */
export function asideWords(current: number | null): { title: string; lede: string } {
  if (current === null || current < 2) return { title: 'Let’s set up your path.', lede: 'Two minutes, then your first topic. You can change any answer later.' };
  if (current === 2) return { title: 'Your path is ready.', lede: 'Your first topic is free. Read it to see how every day works.' };
  return { title: 'Your path is ready.', lede: 'One last step: when should Rx remind you?' };
}
