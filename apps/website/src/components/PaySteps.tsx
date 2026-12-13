import styles from './PaySteps.module.css';

const STEPS = [
  ['Sign in', 'With a code on WhatsApp. No password.'],
  ['Pay once', 'UPI, card or net banking, through Razorpay.'],
  ['Start reading', 'Your plan opens as soon as the payment is confirmed, on every device you sign in on.'],
] as const;

/** "What happens when you pay" (board Plans). Shown only while web checkout is open: it describes a payment you can make. */
export function PaySteps() {
  return (
    <>
      <h2 id="pay-title" className={styles.title}>What happens when you pay</h2>
      <ol className={styles.steps}>
        {STEPS.map(([title, line], i) => (
          <li key={title} className={styles.step}>
            <span className={styles.number} aria-hidden="true">{i + 1}</span>
            <div className={styles.words}>
              <h3 className={styles.head}>{title}</h3>
              <p className={styles.line}>{line}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
