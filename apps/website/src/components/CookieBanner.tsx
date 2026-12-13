'use client';

import { useEffect, useRef, useState } from 'react';
import { CONSENT_EVENT, saveConsent, type ConsentChoice } from '../consent';
import { ConsentRights } from './ConsentRights';
import styles from './Consent.module.css';
import ui from './ui.module.css';

/**
 * The cookie banner (boards CookieWeb, CookieTablet, CookieUpright, CookiePhone). Rendered on the server for a visitor
 * who has not chosen, so it never pops in over someone reading. A labelled region, not a modal: it never takes focus
 * and Esc does nothing, because only a button press is a choice. The two buttons carry equal weight and nothing is
 * chosen for the visitor. While it shows, the page keeps focused things clear of it (scroll-padding-bottom).
 */
export function CookieBanner({ privacy }: { privacy: string }) {
  const [shown, setShown] = useState(true);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    const hide = () => setShown(false);
    window.addEventListener(CONSENT_EVENT, hide);
    return () => window.removeEventListener(CONSENT_EVENT, hide);
  }, []);

  useEffect(() => {
    const el = box.current;
    const root = document.documentElement;
    if (!shown || !el) return;
    const pad = () => { root.style.scrollPaddingBottom = `${el.getBoundingClientRect().height + 24}px`; };
    pad();
    const watch = new ResizeObserver(pad);
    watch.observe(el);
    return () => { watch.disconnect(); root.style.scrollPaddingBottom = ''; };
  }, [shown]);

  if (!shown) return null;
  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setShown(false);
    document.getElementById('main')?.focus({ preventScroll: true });
  };
  return (
    <div className={styles.dock}>
      <section ref={box} className={styles.banner} aria-labelledby="cookie-banner-title">
        <div className={styles.words}>
          <h2 id="cookie-banner-title" className={styles.title}>Cookies on SkillRx</h2>
          <p className={styles.body}>
            We use only what’s needed to run this site. If you allow it, Meta and Google set cookies and see the pages you
            visit here, so we can tell which of our ads work. They also use this under their own policies. Change it any
            time from Cookie choices at the foot of every page. <ConsentRights privacy={privacy} />
          </p>
        </div>
        <div className={styles.pair}>
          <button type="button" className={`${ui.btnOutline} ${styles.choice}`} onClick={() => choose('needed')}>Needed only</button>
          <button type="button" className={`${ui.btnOutline} ${styles.choice}`} onClick={() => choose('ads')}>Allow ad tracking</button>
        </div>
      </section>
    </div>
  );
}
