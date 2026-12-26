import { BrandName } from './BrandName';
import { RxMark } from './RxMark';
import styles from './Wordmark.module.css';

/** Wordmark B: the Rx circle leads the name, whose "Rx" is teal. A link home wherever it stands. */
export function Wordmark({ breathe = false, onInk = false }: { breathe?: boolean; onInk?: boolean }) {
  return (
    <a href="/" aria-label="SkillRx home" className={onInk ? styles.onInk : styles.wordmark}>
      <RxMark size={30} breathe={breathe} />
      <span className={styles.name}><BrandName onInk={onInk} /></span>
    </a>
  );
}
