import { BrandName } from './BrandName';
import { Icon } from './Icon';
import styles from './PlanOffer.module.css';
import ui from './ui.module.css';

interface Props {
  name: string;
  /** The paid plan's name is "SkillRx plan": its "Rx" is teal like every other mention of the name. */
  brand?: boolean;
  price: string;
  per: string;
  note: string;
  lines: readonly string[];
  /** Null: checkout is closed, and the card says so instead of offering a button that cannot work. */
  action: { label: string; href: string; primary: boolean } | null;
}

export function PlanOffer({ name, brand = false, price, per, note, lines, action }: Props) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <h3 className={styles.name}>{brand ? <><BrandName /> plan</> : name}</h3>
        <p className={styles.price}>
          <span className={styles.amount}>{price}</span>
          <span className={styles.per}>{per}</span>
        </p>
        <p className={styles.note}>{note}</p>
      </div>
      <ul role="list" className={styles.lines}>
        {lines.map((l) => (
          <li key={l} className={styles.line}>
            <Icon name="check" className={styles.tick} />
            {l}
          </li>
        ))}
      </ul>
      <div className={ui.btnRow}>
        {action ? (
          <a href={action.href} className={action.primary ? ui.btnPrimary : ui.btnOutline}>{action.label}</a>
        ) : (
          <p className={styles.soon}>Plans open soon</p>
        )}
      </div>
    </article>
  );
}
