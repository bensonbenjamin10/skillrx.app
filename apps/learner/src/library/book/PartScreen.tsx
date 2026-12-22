import { useLibraryLayout } from '@skillrx/ui';
import { useLocalSearchParams } from 'expo-router';
import { LibraryPanes } from '../LibraryPanes';
import { partFrom } from './params';
import { PartPhone } from './PartPhone';

/** A part's own address (/library/part/5?show=to-read&hy=1&short=1): its page in one pane, or the Library open at it. */
export function PartScreen() {
  const { panes } = useLibraryLayout();
  const { number } = useLocalSearchParams<{ number: string }>();
  return panes === 1 ? <PartPhone /> : <LibraryPanes number={partFrom(number) ?? -1} />;
}
