import Image from 'next/image';
import kit from '../kit.module.css';
import ui from '../ui.module.css';
import styles from './Devices.module.css';

/** The app as it is, on the three screens a doctor has. */
export function Devices() {
  return (
    <section aria-labelledby="devices-title" className={`${kit.band} ${styles.section}`}>
      <div className={ui.wrap}>
        <div className={kit.head}>
          <h2 id="devices-title" className={kit.h2}>Start on the ward, finish at your desk</h2>
          <p>SkillRx opens where you stopped, on phone, tablet and web.</p>
        </div>
        <div className={styles.screens}>
          <Image src="/img/web.jpg" width={1440} height={900} sizes="(min-width: 600px) 74vw, 100vw" className={styles.web} alt="SkillRx on the web: today’s note, Fever of unknown origin, lies open beside a button to read it, with the week below." />
          <Image src="/img/tablet.jpg" width={834} height={1194} sizes="(min-width: 600px) 30vw, 60vw" className={styles.tablet} alt="The same day on a tablet" />
          <Image src="/img/phone.jpg" width={390} height={844} sizes="(min-width: 600px) 16vw, 38vw" className={styles.phone} alt="The same day on a phone" />
        </div>
        <p className={`${kit.small} ${styles.foot}`}>The app as it is today. The doctor shown is a sample.</p>
      </div>
    </section>
  );
}
