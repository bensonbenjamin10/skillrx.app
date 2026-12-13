import { color, font, space, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';

/** Welcome's brand row, at the top of the screens a doctor meets with no ← (set to be deleted, keep your account). */
export function BrandRow() {
  return (
    <View style={styles.brand}>
      <RxMark size={32} />
      <Text style={styles.name}>SkillRx</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.xl },
  name: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
});
