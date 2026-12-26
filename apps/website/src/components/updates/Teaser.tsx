'use client';

import type { PublicUpdate } from '@skillrx/contracts';
import { useRef, useState } from 'react';
import kit from '../kit.module.css';
import ui from '../ui.module.css';
import { FilmPlayer } from './FilmPlayer';
import { Still } from './Still';
import styles from './Teaser.module.css';

export interface TeaserItem extends Pick<PublicUpdate, 'slug' | 'title' | 'hero'> {
  /** "WHO, 9 December". */
  from: string;
  film: NonNullable<PublicUpdate['film']>;
}

/** The newest updates that have a film, one of them playing. */
export function Teaser({ items, all }: { items: readonly TeaserItem[]; all: string }) {
  const [open, setOpen] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const pick = (i: number) => {
    setOpen(i);
    // On a phone the film stands under the list.
    if (screen.current!.getBoundingClientRect().bottom > window.innerHeight) screen.current!.scrollIntoView({ block: 'center' });
  };
  return (
    <section aria-labelledby="updates-title" className={`${kit.band} ${styles.section}`}>
      <div className={`${ui.wrap} ${styles.split}`}>
        <div className={styles.side}>
          <h2 id="updates-title" className={kit.h2}>New evidence, in under a minute</h2>
          <p className={styles.lead}>When a guideline or trial changes what you do, SkillRx turns it into a short film, with the full story under it. A doctor checks each one against the original before you see it.</p>
          <ul className={styles.picks}>
            {items.map((u, i) => (
              <li key={u.slug}>
                <button type="button" aria-pressed={i === open} onClick={() => pick(i)}>
                  <Still scene={u.hero} quiet />
                  <span><b>{u.title}</b><small>{u.from}</small></span>
                </button>
              </li>
            ))}
          </ul>
          <a href={all} className={kit.line}>All daily updates</a>
        </div>
        <div ref={screen} className={styles.screen}><FilmPlayer key={items[open]!.slug} film={items[open]!.film} /></div>
      </div>
    </section>
  );
}
