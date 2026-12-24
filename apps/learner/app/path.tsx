import { Redirect, useLocalSearchParams } from 'expo-router';
import { keptQuery } from '../src/path/plan/start';

/** The Path tab's old address (ADR-0036): a saved link opens Today, with Plan with Rx's words kept. */
export default function Path() {
  return <Redirect href={{ pathname: '/today', params: keptQuery(useLocalSearchParams()) }} />;
}
