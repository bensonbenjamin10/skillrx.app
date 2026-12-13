'use client';

import { useEffect, useState } from 'react';
import styles from './LegalPage.module.css';

/**
 * "On this page" (legal boards): a sticky list beside the text on tablet sideways and web, marking the section in view;
 * on the phone and tablet upright a closed list above the text that opens in place.
 */
export function LegalToc({ sections }: { sections: { id: string; heading: string }[] }) {
  const [current, setCurrent] = useState(sections[0]?.id ?? '');
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const seen = new Map<string, boolean>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = sections.find((s) => seen.get(s.id));
        if (first) setCurrent(first.id);
      },
      { rootMargin: '-80px 0px -55% 0px' },
    );
    els.forEach((e) => watch.observe(e));
    return () => watch.disconnect();
  }, [sections]);

  const links = (mark: boolean) =>
    sections.map((s) => (
      <a key={s.id} href={`#${s.id}`} className={mark && s.id === current ? styles.tocCurrent : styles.tocLink} aria-current={mark && s.id === current ? 'location' : undefined}>
        {s.heading}
      </a>
    ));
  return (
    <>
      <nav aria-label="On this page" className={styles.toc}>
        <p className={styles.tocTitle}>On this page</p>
        {links(true)}
      </nav>
      <details className={styles.tocFold}>
        <summary className={styles.tocButton}>
          On this page
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </summary>
        <nav aria-label="On this page" className={styles.tocList}>{links(false)}</nav>
      </details>
    </>
  );
}
