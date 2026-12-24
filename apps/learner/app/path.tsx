import { Redirect, useLocalSearchParams } from 'expo-router';
import type { StartQuery } from '../src/path/plan/start';

/** The Path tab's old address (ADR-0036): a saved link opens Today, with Plan with Rx's words kept. */
export default function Path() {
  const { plan, from, to, first, goal } = useLocalSearchParams<StartQuery & { plan?: string; goal?: string }>();
  const kept = Object.entries({ plan, from, to, first, goal }).filter((e): e is [string, string] => typeof e[1] === 'string');
  return <Redirect href={{ pathname: '/today', params: Object.fromEntries(kept) }} />;
}
