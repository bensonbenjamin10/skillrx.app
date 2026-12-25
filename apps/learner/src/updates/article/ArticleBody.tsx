import type { UpdateArticle } from '@skillrx/contracts';
import { color, font, radius, readerTheme, updateType } from '@skillrx/tokens';
import type { UpdatesLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FilmHero } from '../film/FilmHero';
import { SceneView } from '../drawing/SceneView';
import { articleMeta, kickerOf } from '../words';
import { Blocks } from './Blocks';
import { CorrectionBox } from './CorrectionBox';
import { Prose } from './Prose';
import { SourceLine } from './SourceLine';

const t = readerTheme.paper;

/**
 * One update as doctors read it (boards ArticlePhone, ArticleLong, UpdatesWeb): what it is and where it is from, its
 * drawing, "What changes for you" on teal, then its parts and the original it rests on. The admin's check shows the
 * same words in the same place, so what is signed off is what doctors see. Its notes and questions (`children`) stand
 * before the source line, and the way to the next update after it.
 */
export function ArticleBody({ article, layout, meta, children, next }: { article: UpdateArticle; layout: UpdatesLayout['article']; meta?: string; children?: ReactNode; next?: ReactNode }) {
  const title = layout.wide ? updateType.titleWide : updateType.title;
  const change = (
    <View style={styles.change}>
      <Text style={styles.changeHead}>What changes for you</Text>
      <Prose text={article.change} />
    </View>
  );
  return (
    <>
      <View style={styles.head}>
        <Text style={[styles.kicker, article.india && styles.india]}>{kickerOf(article)}</Text>
        <Text accessibilityRole="header" aria-level={1} style={[styles.title, { fontSize: title.size, lineHeight: title.line }]}>
          {article.title}
        </Text>
        <Text style={styles.meta}>{meta ?? articleMeta(article)}</Text>
      </View>
      <CorrectionBox key={`corrections ${article.slug}`} corrections={article.corrections} />
      {article.film ? (
        <FilmHero key={`${article.slug} ${article.version}`} film={article.film} layout={layout}>
          {change}
        </FilmHero>
      ) : (
        <>
          <SceneView scene={article.hero} width={layout.width} height={layout.hero} radius={radius.card} />
          {change}
        </>
      )}
      <Blocks blocks={article.blocks} layout={layout} />
      {children}
      <SourceLine source={article.source} />
      {next}
    </>
  );
}

const line = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  head: { gap: 8 },
  kicker: { fontFamily: font.uiSemibold, fontSize: updateType.meta.size, lineHeight: 18, color: t.tealText },
  india: { color: color.india },
  title: { fontFamily: font.heading, color: t.ink },
  meta: { fontFamily: font.ui, ...line, color: t.muted },
  change: { backgroundColor: t.tealTint, borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 14, gap: 2 },
  changeHead: { fontFamily: font.uiSemibold, ...line, color: t.tealText },
});
