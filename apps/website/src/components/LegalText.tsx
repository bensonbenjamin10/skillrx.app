import type { Block, Inline } from '../legal/parse';
import styles from './LegalPage.module.css';

const inlines = (parts: Inline[]) =>
  parts.map((p, i) => {
    if (typeof p === 'string') return p;
    if (p.tag === 'a') return <a key={i} href={p.href}>{inlines(p.children)}</a>;
    const Tag = p.tag;
    return <Tag key={i}>{inlines(p.children)}</Tag>;
  });

/** The blocks of a legal page as the app wrote them: paragraphs, lists and the boxed note. */
export function LegalText({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.kind === 'p' ? <p key={i} className={styles.p}>{inlines(b.children)}</p>
          : b.kind === 'ul' ? <ul key={i} className={styles.ul}>{b.items.map((it, j) => <li key={j}>{inlines(it)}</li>)}</ul>
            : <div key={i} role="note" className={styles.note}><LegalText blocks={b.blocks} /></div>,
      )}
    </>
  );
}
