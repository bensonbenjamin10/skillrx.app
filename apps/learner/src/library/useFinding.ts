import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { useBackCloses } from './book/useBackCloses';
import { useSlashFind } from './book/useSlashFind';

/**
 * The Library's Find box as a page holds it: its words, whether it is open, and the chapter card a result opened. "/"
 * opens it (the web); Escape, Cancel and Android's Back close it and take its words. `onOpen` runs first where the box is
 * out of view (a part scrolled down on a phone).
 */
export function useFinding(initial = '', onOpen?: () => void) {
  const [query, setQuery] = useState(initial);
  const [finding, setFinding] = useState(false);
  const [chapter, setChapter] = useState<number | null>(null);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const cancel = () => {
    setQuery('');
    setFinding(false);
    setChapter(null);
    if (initial) router.setParams({ q: undefined });
    field.current?.blur();
  };
  const open = () => {
    onOpen?.();
    setFinding(true);
    setTimeout(() => field.current?.focus(), 50);
  };
  useSlashFind(open);
  useBackCloses(finding || query.trim().length > 0, cancel);
  return { query, setQuery, finding, start: () => setFinding(true), searching: query.trim().length > 0, open, cancel, chapter, setChapter, field };
}
export type Finding = ReturnType<typeof useFinding>;
