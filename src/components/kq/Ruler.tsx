import styles from './Ruler.module.css';

export interface RulerProps {
  /** Current value; the ruler scrolls so it sits under the centre pointer. */
  value: number;
  /** Pixel distance between unit ticks. */
  unitWidth?: number;
  /** Units drawn on each side of the value. */
  span?: number;
  /** Bigger tick + label every N units. */
  majorEvery?: number;
}

/** Display-only helper beside a NumberField - typing remains the primary input. */
export function Ruler({ value, unitWidth = 14, span = 14, majorEvery = 5 }: RulerProps) {
  const start = Math.floor(value) - span;
  const ticks: number[] = [];
  for (let n = start; n <= Math.ceil(value) + span; n += 1) ticks.push(n);

  return (
    <div className={styles.ruler} aria-hidden="true">
      <div className={styles.pointer} />
      {ticks.map((n) => {
        const major = n % majorEvery === 0;
        return (
          <div key={n} className={styles.tick} style={{ left: `calc(50% + ${(n - value) * unitWidth}px)` }}>
            <span className={major ? styles.major : styles.minor} />
            {major && <span className={styles.label}>{n}</span>}
          </div>
        );
      })}
    </div>
  );
}
