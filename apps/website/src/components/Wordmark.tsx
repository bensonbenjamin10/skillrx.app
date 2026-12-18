import { BrandName } from './BrandName';
import { RxMark } from './RxMark';
import styles from './Wordmark.module.css';

/** Wordmark B: the Rx circle leads the name, whose "Rx" is teal. A link home wherever it stands. */
export function Wordmark({ breathe = false }: { breathe?: boolean }) {
  return (
    <a href="/" aria-label="SkillRx home" className={styles.wordmark}>
      <RxMark size={30} breathe={breathe} />
      <span className={styles.name}><BrandName /></span>
    </a>
  );
}
