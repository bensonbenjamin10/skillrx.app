import { StatusBar } from 'expo-status-bar';
import { useInFront } from '../open/useInFront';

/** The phone's own icons over the note: light on the night page, and only while the note is the page in front. */
export function ReaderStatusBar({ night }: { night: boolean }) {
  return useInFront() ? <StatusBar style={night ? 'light' : 'dark'} /> : null;
}
