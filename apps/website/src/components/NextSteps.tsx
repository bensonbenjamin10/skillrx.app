import styles from './NextSteps.module.css';
import ui from './ui.module.css';

/**
 * "Your next step" (home restyle boards, 17 Dec 2026): three steps to tonight's note. The board's "Ask us on WhatsApp"
 * button is not drawn until Benson gives the number (spec, item 8): no button that leads nowhere.
 */
export function NextSteps({ freeMinutes }: { freeMinutes: number | null }) {
  const free = freeMinutes ? `Free, with a WhatsApp code. ${freeMinutes} minutes of reading every day, no card.` : 'Free, with a WhatsApp code. Free reading every day, no card.';
  const steps = [
    { title: 'Tell us your exam', text: 'Where you stand, your exam and how long you have each night.' },
    { title: 'Read tonight’s note', text: free },
    { title: 'Keep the path', text: 'Come back tomorrow and the next note is waiting. A plan removes the daily reading limit.' },
  ];
  return (
    <section aria-labelledby="next-title" className={`${ui.section} ${styles.section}`}>
      <div className={ui.wrap}>
        <p className={ui.kicker}>Your next step</p>
        <h2 id="next-title" className={`${ui.h2} ${styles.title}`}>Three steps to tonight’s note.</h2>
        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <li key={s.title} className={styles.step}>
              <span className={styles.n}>Step {i + 1}</span>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className={styles.text}>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
