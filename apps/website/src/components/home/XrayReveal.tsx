'use client';

import Image from 'next/image';
import { useState } from 'react';
import kit from '../kit.module.css';
import styles from './XrayReveal.module.css';

/** A real film from a live note: look first, then see what it is. */
export function XrayReveal({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className={`${styles.film} ${className}`}>
      <Image
        src="/img/coffee-bean.jpg"
        width={750}
        height={953}
        sizes="(min-width: 1024px) 42vw, 100vw"
        className={styles.picture}
        alt="Erect abdominal radiograph. A huge gas-filled loop in the shape of an upside-down U fills the upper abdomen, with a long fluid level on the left."
      />
      <figcaption className={styles.words}>
        <h3 className={kit.h3}>It shows you the real film</h3>
        <p className={styles.say} aria-live="polite">
          {open ? (
            <><b>Sigmoid volvulus: the coffee bean sign,</b> an upside-down U of gas that reaches the diaphragm (arrow). This is a child, which is unusual; the sign is the same in adults.</>
          ) : (
            'What do you see?'
          )}
        </p>
        <button type="button" className={kit.pale} onClick={() => setOpen((o) => !o)}>{open ? 'Hide the answer' : 'Show the answer'}</button>
        <small className={styles.credit}>X-ray: Cureus 2026;18(7):e112690, CC BY 4.0, via PMC</small>
      </figcaption>
    </figure>
  );
}
