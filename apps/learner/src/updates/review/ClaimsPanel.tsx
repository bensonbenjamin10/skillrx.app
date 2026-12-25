import type { AdminUpdateDetail } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { ClaimRow } from './ClaimRow';
import { checkHeading } from './words';

/** What the doctor who signs off needs beside the update (board Approve): every claim with its original, and the notes it touches. */
export function ClaimsPanel({ review, sentBackFor, read, onRead, mine, onFix }: { review: NonNullable<AdminUpdateDetail['review']>; sentBackFor: string | null; read: ReadonlySet<string>; onRead: (id: string) => void; mine: ReadonlySet<string>; onFix: (id: string) => void }) {
  const h = checkHeading(review.claims, read, review.secondReading);
  // What needs the doctor comes first.
  const order = { unsourced: 0, look: 1, supported: 2 } as const;
  const claims = [...review.claims].sort((a, b) => order[a.state] - order[b.state]);
  return (
    <View>
      <Text accessibilityRole="header" aria-level={2} style={styles.title}>
        {sentBackFor ? 'Sent back to be written again' : h.title}
      </Text>
      <Text style={styles.body}>{sentBackFor ?? h.body}</Text>
      <View role="list">
        {claims.map((c) => (
          <ClaimRow key={c.id} claim={c} read={read.has(c.id)} mine={mine.has(c.id)} onRead={() => onRead(c.id)} onFix={!sentBackFor && c.state === 'look' && review.places[c.id]?.length ? () => onFix(c.id) : null} />
        ))}
      </View>
      {review.unseen.length ? (
        <>
          <Text accessibilityRole="header" aria-level={2} style={styles.head}>
            Words the page does not show
          </Text>
          {review.unseen.map((u, i) => (
            <View key={i} style={styles.note}>
              <Text style={styles.line}>{u.where}</Text>
              <Text style={styles.said}>{u.words}</Text>
            </View>
          ))}
        </>
      ) : null}
      {review.article.notes.length ? (
        <>
          <Text accessibilityRole="header" aria-level={2} style={styles.head}>
            Notes this touches
          </Text>
          {review.article.notes.map((n) => (
            <View key={n.slug} style={styles.note}>
              <Text style={styles.noteTitle}>{n.title}</Text>
              <Text style={styles.line}>{n.line}</Text>
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, color: color.ink },
  body: { marginTop: 6, marginBottom: 18, fontFamily: font.ui, fontSize: type.body.size, lineHeight: 24, color: color.textSecondary },
  head: { marginTop: 18, marginBottom: 6, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: color.ink },
  note: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: color.line },
  said: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.ink },
  noteTitle: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
