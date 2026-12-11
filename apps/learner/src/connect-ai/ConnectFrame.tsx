import { color, font, space, type } from '@skillrx/tokens';
import { BACK_SLOT, BackButton, RxMark, Screen, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ConnectAside } from './ConnectAside';

interface Props {
  children: ReactNode;
  /** ← back to Today. Left out while an AI app's request is open: that page is opened by the app and leaves to it. */
  onBack?: () => void;
  /** The page's toast ("Copied"). */
  overlay?: ReactNode;
}

/**
 * The frame of /connect-ai, in the sign-in frame's look: phone edge to edge, tablet a white card under a brand bar,
 * web the dark side panel beside the column. ← sits where every other step has it (round 2, A47).
 */
export function ConnectFrame({ children, onBack, overlay }: Props) {
  const { layoutClass } = useLayout('form', true);
  const back = onBack ? <BackButton onPress={onBack} accessibilityLabel="Back to Today" /> : null;
  return (
    <Screen kind="form" card aside={<ConnectAside />} overlay={overlay}>
      {layoutClass === 'desktop' ? (
        <View style={styles.desktopTop}>{back}</View>
      ) : (
        <View style={styles.brand}>
          {back}
          <RxMark size={32} />
          <Text style={styles.name}>SkillRx admin</Text>
        </View>
      )}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  desktopTop: { height: 72, justifyContent: 'flex-start' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: BACK_SLOT, marginBottom: space.xl },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
});
