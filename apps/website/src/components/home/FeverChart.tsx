import styles from './FeverChart.module.css';

const DAYS = 22;
const LEFT = 40;
const STEP = 25.4;
const y = (t: number) => Number((112 - (t - 36.8) * 36).toFixed(1));
/** Evening spikes over three weeks, each past the 38.3 line that defines the condition. */
const TRACE = Array.from({ length: DAYS }, (_, i) => {
  const morning = 37.2 + 0.25 * Math.sin(i);
  const evening = 38.95 + 0.6 * Math.sin(i * 1.9) + 0.3 * Math.sin(i * 0.7);
  const x = LEFT + i * STEP;
  return `${x.toFixed(1)} ${y(morning)}L${(x + STEP / 2).toFixed(1)} ${y(evening)}`;
}).join('L');

/** The drawing beside "What counts as FUO". */
export function FeverChart() {
  return (
    <svg className={styles.chart} viewBox="0 0 620 142" role="img" aria-label="A temperature chart over 3 weeks, spiking above 38.3 degrees again and again">
      <path d={`M40 ${y(38.3)}H606`} className={styles.level} />
      <path d={`M${TRACE}`} pathLength={1} className={styles.trace} />
      <text className={styles.axis} x="0" y={y(38.3) + 4}>38.3</text>
      <text x="40" y="138">Day 1</text>
      <text x="606" y="138" textAnchor="end">3 weeks</text>
    </svg>
  );
}
