import { color, font, space, type } from '@skillrx/tokens';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { PRIVACY_URL } from '../../sign-in/useTerms';
import { footFor, NEVER_TEXT, PRIVACY_LINK, NEVER_TITLE, SHARED_TITLE, sharedItems } from './copy';

/** What is shared, Never shared for ads and the foot: the same under the notice's switch and Me's (boards AdOnNotice*, AdOnMeScreen*). */
export function AdDetails({ where }: { where: 'notice' | 'me' }) {
  return (
    <View>
      <Text accessibilityRole="header" aria-level={2} style={styles.h2}>{SHARED_TITLE}</Text>
      <View accessibilityRole="list" style={styles.list}>
        {sharedItems(where).map((item) => (
          <View key={item} accessibilityRole={'listitem' as never} style={styles.item}>
            <Text style={styles.bullet} aria-hidden>•</Text>
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </View>
      <Text accessibilityRole="header" aria-level={2} style={styles.h2}>{NEVER_TITLE}</Text>
      <Text style={[styles.body, styles.never]}>{NEVER_TEXT}</Text>
      <Text style={styles.foot}>
        {footFor(where)}{' '}
        <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(PRIVACY_URL)}>{PRIVACY_LINK}</Text>.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h2: { marginTop: space.xl, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  list: { marginTop: space.sm, gap: space.xs },
  item: { flexDirection: 'row', gap: space.sm, paddingLeft: 2 },
  bullet: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  body: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  never: { marginTop: space.sm },
  foot: { marginTop: space.xl, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  link: { color: color.tealText, textDecorationLine: 'underline' },
});
