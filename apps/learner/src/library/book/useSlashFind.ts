import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

type Key = { key: string; preventDefault: () => void };
type Doc = { addEventListener(t: 'keydown', f: (e: Key) => void): void; removeEventListener(t: 'keydown', f: (e: Key) => void): void; activeElement?: { tagName?: string } };

/** Web: "/" opens Find, as on Home so in a part (rule 9), unless the doctor is typing somewhere. */
export function useSlashFind(open: () => void): void {
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const doc = (globalThis as { document?: Doc }).document;
    if (!doc) return;
    const on = (e: Key) => {
      const tag = doc.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        openRef.current();
      }
    };
    doc.addEventListener('keydown', on);
    return () => doc.removeEventListener('keydown', on);
  }, []);
}
