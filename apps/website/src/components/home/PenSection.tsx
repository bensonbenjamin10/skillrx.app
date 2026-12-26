import kit from '../kit.module.css';
import ui from '../ui.module.css';
import { PenFilm } from './PenFilm';
import { PenPad } from './PenPad';
import styles from './PenSection.module.css';

/** Writing on a note. Shown only once the pen is on for doctors (SKILLRX_PEN, src/config.ts). */
export function PenSection() {
  return (
    <section id="pen" aria-labelledby="pen-title" className={kit.band}>
      <div className={ui.wrap}>
        <div className={kit.head}>
          <h2 id="pen-title" className={kit.h2}>Write on the page, like you do in the book</h2>
          <p>In the tablet app, touch the note with your pen and it writes. Your finger still scrolls. What you write stays beside its paragraph, and you can read it on your phone and on the web.</p>
        </div>
        <PenFilm />
        <div className={styles.yours}><PenPad /></div>
        <p className={kit.small}>An animation of the app’s reader, with real words from a live note. The apps for iPhone, iPad and Android are being built.</p>
      </div>
    </section>
  );
}
