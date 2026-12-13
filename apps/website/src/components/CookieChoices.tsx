'use client';

import { useEffect, useRef, useState } from 'react';
import { CHOICES_EVENT, consentFromCookies, saveConsent } from '../consent';
import { ConsentRights } from './ConsentRights';
import styles from './Consent.module.css';
import ui from './ui.module.css';

/**
 * The Cookie choices panel (boards ChoicesWeb, ChoicesTablet, ChoicesUpright, ChoicesPhone): a modal dialog over a
 * scrim, a bottom sheet on the phone. Opened by the footer's Cookie choices button. Focus starts on the heading and
 * stays in the panel while the page behind is inert; Esc or the X closes without saving, and focus goes back to the
 * button that opened it. Ad measurement is off until the visitor turns it on and presses Save choices.
 */
export function CookieChoices({ privacy }: { privacy: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [ads, setAds] = useState(false);

  useEffect(() => {
    const open = () => {
      const d = dialog.current;
      if (!d || d.open) return;
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setAds(consentFromCookies(document.cookie) === 'ads');
      d.showModal();
      title.current?.focus();
    };
    window.addEventListener(CHOICES_EVENT, open);
    return () => window.removeEventListener(CHOICES_EVENT, open);
  }, []);

  const close = () => dialog.current?.close();
  const restore = () => {
    const back = opener.current ?? document.querySelector<HTMLElement>('[data-cookie-choices]');
    back?.focus();
  };
  const save = () => {
    saveConsent(ads ? 'ads' : 'needed');
    close();
  };

  return (
    <dialog ref={dialog} className={styles.panel} aria-labelledby="cookie-choices-title" aria-modal="true" onClose={restore}>
      <div className={styles.panelHead}>
        <h2 id="cookie-choices-title" ref={title} tabIndex={-1} className={styles.panelTitle}>Cookie choices</h2>
        <button type="button" className={styles.close} aria-label="Close" onClick={close}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div className={styles.rows}>
        <div className={styles.row}>
          <span className={styles.rowWords}>
            <span className={styles.rowTitle}>Needed to run the site</span>
            <span className={styles.rowText}>Keeps you signed in, and caps the Ask Rx demo once you use it.</span>
          </span>
          <span className={styles.always}>Always on</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={ads}
          aria-labelledby="cookie-ads-title"
          aria-describedby="cookie-ads-text"
          className={`${styles.row} ${styles.switchRow}`}
          onClick={() => setAds((a) => !a)}
        >
          <span className={styles.rowWords}>
            <span id="cookie-ads-title" className={styles.rowTitle}>Ad measurement</span>
            <span id="cookie-ads-text" className={styles.rowText}>
              Meta and Google set cookies and see the pages you visit here, so we learn which ads work and stop paying for
              ones that don’t. They also use it under their own policies. Off until you turn it on.
            </span>
          </span>
          <span aria-hidden="true" className={ads ? styles.trackOn : styles.track}><span className={styles.knob} /></span>
        </button>
      </div>
      <p className={styles.note}>
        Applies to this browser from now on. Ad measurement in the app is in Me. <ConsentRights privacy={privacy} />
      </p>
      <div className={styles.saveRow}>
        <button type="button" className={ui.btnPrimary} onClick={save}>Save choices</button>
      </div>
    </dialog>
  );
}
