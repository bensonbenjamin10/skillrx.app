import type { Span } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { PageRef } from '../PageRef';
import { Rich } from '../Rich';

/** A picture's caption and credit line under it (boards "Reader with media"), inset to the text's edge. */
export function MediaCaption({ caption, credit, pageRef, inset }: { caption?: readonly Span[]; credit: string; pageRef: string | null; inset: number }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.wrap, { paddingHorizontal: inset }]}>
      {caption ? (
        <Rich spans={caption} style={[styles.caption, { color: t.secondary }]}>
          <PageRef label={pageRef} />
        </Rich>
      ) : null}
      <Text style={[styles.credit, { color: t.muted }]}>
        Credit: {credit}
        {caption ? null : <PageRef label={pageRef} />}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  caption: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  credit: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
