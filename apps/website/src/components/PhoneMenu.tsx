'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { siteBreakpoint } from '@skillrx/tokens';
import { Icon } from './Icon';
import styles from './PhoneMenu.module.css';
import ui from './ui.module.css';

interface Props {
  links: readonly { label: string; href: string; current: boolean }[];
  /** Null when signed in on this browser: the header's "Open SkillRx" is the way on, so the menu has no foot. */
  signIn: string | null;
  foot: string;
}

/**
 * The phone menu (board PhoneMenu, approved by Benson 13 Dec 2026, 22:41 IST): below a tablet on its side a menu
 * button opens the site's pages as a full panel, with Sign in at its foot. The panel follows the button in the page, so
 * Tab walks into it; Esc or the button closes it and focus returns to the button. The page behind is inert and does not scroll; a link to
 * a section of the same page closes the menu and moves focus to that section.
 */
export function PhoneMenu({ links, signIn, foot }: Props) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(`(min-width: ${siteBreakpoint.tablet}px)`);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onWide = () => {
      if (!wide.matches) return;
      setOpen(false);
      button.current?.focus();
    };
    // The page behind the panel is out of reach while it is open: no Tab into it, no screen reader reading it.
    const behind = Array.from(document.querySelectorAll<HTMLElement>('main, footer, [data-consent-dock]'));
    behind.forEach((el) => (el.inert = true));
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.body.style.overflow = before;
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  // Back to a page kept in the browser's memory: it comes back with the menu closed.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setOpen(false);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  /** A link to a section of this page closes the menu and takes focus there; a link to another page just goes. */
  const onLink = (href: string) => {
    if (!href.startsWith('#')) return;
    setOpen(false);
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Menu"
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={open ? 'close' : 'menu'} size={22} />
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        <nav aria-label="Pages" className={styles.list}>
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={l.current ? styles.current : styles.link}
              aria-current={l.current ? 'page' : undefined}
              onClick={() => onLink(l.href)}
            >
              {l.label}
              <Icon name="chevron" size={20} className={styles.chevron} />
            </a>
          ))}
        </nav>
        {signIn && (
          <div className={styles.foot}>
            <div className={ui.btnRow}>
              <a href={signIn} className={ui.btnOutline}>Sign in</a>
            </div>
            <p className={styles.note}>{foot}</p>
          </div>
        )}
      </div>
    </>
  );
}
