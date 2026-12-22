import { router } from 'expo-router';
import { useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { ReaderStates } from './ReaderStates';
import { ReadingView } from './ReadingView';
import { TextSizeProvider } from './TextSizeProvider';
import { ReaderThemeContext, themeFor } from './theme';
import { useThemePref } from './useThemePref';
import { useTopicData } from './useTopicData';

/** Leaving keeps the place (it is saved as the doctor reads), so no exit prompt is needed (board "States"). */
const close = () => (router.canGoBack() ? router.back() : router.replace('/today'));

/**
 * Spine steps 8 and 11: a topic's note, in the reading theme the doctor picked. Loads the note and the doctor's place
 * and answers together, then hands them to the reading view (opened at `at`, a recall card's source, when given).
 */
export function TopicReader({ slug, at, listen }: { slug: string; at?: string; listen?: 'play' | 'read' }) {
  const { load, retry } = useTopicData(slug);
  const [pref, setPref] = useThemePref();
  const dark = useColorScheme() === 'dark';
  const onClose = useCallback(() => close(), []);
  // The doctor's theme is read from the device first (at once on the web): nothing is drawn in the wrong one.
  if (pref === null) return null;
  const theme = themeFor(pref, dark);
  return (
    <ReaderThemeContext.Provider value={theme}>
      {load.state === 'ready' ? (
        <TextSizeProvider>
          <ReadingView key={slug} slug={slug} openAt={at} listenNow={listen} data={load.data} pref={pref} onPref={setPref} onClose={onClose} onReload={retry} />
        </TextSizeProvider>
      ) : (
        <ReaderStates failure={load.state === 'failed' ? load.failure : null} onRetry={retry} onClose={onClose} />
      )}
    </ReaderThemeContext.Provider>
  );
}
