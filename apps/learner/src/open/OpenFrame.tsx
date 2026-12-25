import { NOTE_PAGE, useOpenLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OpenFlag, type Flag } from './OpenFlag';
import { OpenHead, type OpenHeadProps } from './OpenHead';
import { OpenHeader, type OpenAccount } from './OpenHeader';
import { OpenPanel } from './OpenPanel';
import type { Say } from './OpenSay';
import { useSceneMood, type Mood } from './scene/moods';
import { useInFront } from './useInFront';

interface Props extends OpenHeadProps {
  mood: Mood;
  say?: Say | null;
  account?: OpenAccount;
  flag?: Flag | null;
  /** The step's main actions, held under what scrolls. */
  footer?: ReactNode;
  /** A choice's full list (PickerPanel), in place of the step. */
  over?: ReactNode;
  /** A screen whose choices come and go (Change my goal): its panel keeps one height, so nothing moves under her finger. */
  held?: boolean;
  /** None: only the scene and the mark (the app is still finding out who is here). */
  children?: ReactNode;
}

/**
 * Every step of the opening, sign-in and the code (ADR-0042, the Open notes boards): what Rx says over the moving
 * notes, and the panel that holds the step. The scene itself is the layout's (app/(open)/_layout), one under them all;
 * this only tells it the step's light and pace.
 */
export function OpenFrame({ mood, say = null, account, flag, footer, over, held, children, ...head }: Props) {
  const { mode, stage, width } = useOpenLayout();
  const insets = useSafeAreaInsets();
  const front = useInFront();
  const panel = children !== undefined;
  useSceneMood(mood, front, panel);
  const side = mode === 'side';
  // It hangs off the page in front, and ends before the panel however long the exam's name.
  const beside = { left: stage.centre, right: width - insets.right - stage.edge, top: insets.top + stage.top + ((stage.page * NOTE_PAGE.height) / NOTE_PAGE.width) * 0.7 };
  return (
    <View style={styles.fill}>
      <OpenHeader say={say} account={account} />
      {side && flag ? (
        <View pointerEvents="none" style={[styles.beside, beside]}>
          <View style={{ flexShrink: 1, width: stage.page * 0.4 }} />
          <OpenFlag {...flag} style={styles.whole} />
        </View>
      ) : null}
      {panel ? (
        <OpenPanel head={<OpenHead {...head} />} footer={footer} flag={side ? null : flag} front={front} over={over} held={held}>
          {children}
        </OpenPanel>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  beside: { position: 'absolute', flexDirection: 'row' },
  whole: { flexShrink: 0 },
});
