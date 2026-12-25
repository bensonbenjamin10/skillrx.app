import { color, font } from '@skillrx/tokens';
import { Linking, Platform, StyleSheet, Text } from 'react-native';

/** A link to a page outside SkillRx, inside a line of words. On the web it is a real link, in a new tab. */
export function OutLink({ url, label, name }: { url: string; label: string; name?: string }) {
  const web = Platform.OS === 'web' ? ({ href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as object) : { onPress: () => void Linking.openURL(url).catch(() => undefined) };
  return (
    <Text accessibilityRole="link" accessibilityLabel={name} style={styles.link} {...web}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({ link: { fontFamily: font.uiMedium, color: color.tealText, textDecorationLine: 'underline' } });
