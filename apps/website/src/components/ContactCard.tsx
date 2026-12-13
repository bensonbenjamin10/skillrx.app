import type { ReactNode } from 'react';
import styles from './ContactCard.module.css';
import { Icon, type IconName } from './Icon';
import ui from './ui.module.css';

interface Props {
  icon: IconName;
  title: string;
  line: ReactNode;
  /** The way to reach us: an address, or a slot while Benson has not given it. */
  detail: ReactNode;
  /** Null while there is nothing to open (no number yet): no button that cannot work. */
  action: { label: string; href: string } | null;
}

/** One way to reach us (board Contact): side by side from the tablet width, a row on a tablet held upright. */
export function ContactCard({ icon, title, line, detail, action }: Props) {
  return (
    <article className={styles.card}>
      <span className={styles.icon}><Icon name={icon} size={24} /></span>
      <div className={styles.words}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.line}>{line}</p>
        <div className={styles.detail}>{detail}</div>
      </div>
      {action && (
        <div className={`${ui.btnRow} ${styles.action}`}>
          <a href={action.href} className={ui.btnOutline}>{action.label}</a>
        </div>
      )}
    </article>
  );
}
