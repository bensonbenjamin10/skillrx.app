import { color, font, space, type } from '@skillrx/tokens';
import { Button, CloseButton, Sheet } from '@skillrx/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AdDetails } from './AdDetails';
import { AdSwitchRow } from './AdSwitchRow';
import { AD_TITLE, NOTICE_LEDE } from './copy';
import { setSignInAllowed, useSignInChoice } from './signInChoice';

/**
 * The notice behind "See what is shared, or turn it off" (boards AdOnNotice*, spec rules 7 to 11): the one Sheet, in the
 * order of Me's screen: title, lede, the switch, What is shared, Never shared for ads, the foot, Done. The title and ✕
 * stay at the top and Done at the foot; everything between scrolls on a short phone or with large text. The switch is
 * the sign-in's own choice ({@link useSignInChoice}); Done, ✕, the scrim and back keep it as she left it.
 */
export function AdNotice({ open, onClose }: { open: boolean; onClose: () => void }) {
  const choice = useSignInChoice();
  // A hairline above Done only while the body scrolls (a short phone, large text; board AdOnStates).
  const [box, setBox] = useState(0);
  const [content, setContent] = useState(0);
  const scrolls = content > box + 1;
  return (
    <Sheet open={open} onClose={onClose} closeLabel="Close ad measurement" accessibilityLabel={AD_TITLE} ownClose>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={1} style={styles.title}>{AD_TITLE}</Text>
        <CloseButton onPress={onClose} accessibilityLabel="Close ad measurement" inset={0} />
      </View>
      <ScrollView style={styles.body} contentContainerStyle={styles.bodyIn} onLayout={(e) => setBox(e.nativeEvent.layout.height)} onContentSizeChange={(_, h) => setContent(h)}>
        <Text style={styles.lede}>{NOTICE_LEDE}</Text>
        <View style={styles.switch}>
          <AdSwitchRow where="notice" allowed={choice.allowed} onToggle={() => setSignInAllowed(!choice.allowed)} />
        </View>
        <AdDetails where="notice" />
      </ScrollView>
      <View style={[styles.foot, scrolls && styles.footRule]}>
        <Button label="Done" variant="link" onPress={onClose} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { minHeight: 40, justifyContent: 'center', paddingRight: 44 },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  body: { flexShrink: 1, minHeight: 0 },
  bodyIn: { paddingTop: space.sm },
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  switch: { marginTop: space.lg },
  foot: { marginTop: space.md },
  footRule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border, paddingTop: space.sm },
});
