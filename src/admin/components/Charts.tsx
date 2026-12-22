import type { CountRow } from '../../api/types';

/** Horizontal bars with the count at the end (no colour meaning beyond "more"). */
export function BarList({ rows, tone = 'blue', empty = 'ไม่มีข้อมูลในช่วงนี้' }: { rows: CountRow[]; tone?: 'blue' | 'orange'; empty?: string }) {
  if (rows.length === 0) return <p className="adm-muted">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="adm-bars">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="adm-bar-label">{r.label}</span>
          <span className="adm-bar-track">
            <span className={`adm-bar-fill ${tone}`} style={{ width: `${(r.count / max) * 100}%` }} />
          </span>
          <span className="adm-bar-value">{r.count.toLocaleString('th-TH')}</span>
        </li>
      ))}
    </ul>
  );
}

/** Screenings per day for the selected range; days without a screening show as zero. */
export function DayBars({ days, from, to }: { days: Array<{ date: string; count: number }>; from: string; to: string }) {
  const counts = new Map(days.map((d) => [d.date, d.count]));
  const all: Array<{ date: string; count: number }> = [];
  for (let d = new Date(from); d <= new Date(to) && all.length < 400; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    all.push({ date: key, count: counts.get(key) ?? 0 });
  }
  if (all.length === 0) return null;
  const max = Math.max(...all.map((d) => d.count), 1);
  const W = 600;
  const H = 150;
  const bw = W / all.length;
  const fmt = (s: string) => new Date(s).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
  return (
    <svg viewBox={`0 0 ${W} ${H + 22}`} className="adm-daybars" role="img" aria-label={`จำนวนการคัดกรองรายวัน สูงสุด ${max} ราย/วัน`}>
      {all.map((d, i) => {
        const h = (d.count / max) * H;
        return (
          <rect key={d.date} x={i * bw + bw * 0.15} y={H - h} width={Math.max(bw * 0.7, 1)} height={h} rx={2}>
            <title>{`${fmt(d.date)}: ${d.count} ราย`}</title>
          </rect>
        );
      })}
      <line x1={0} x2={W} y1={H + 0.5} y2={H + 0.5} />
      <text x={0} y={H + 16}>{fmt(all[0].date)}</text>
      <text x={W} y={H + 16} textAnchor="end">{fmt(all[all.length - 1].date)}</text>
    </svg>
  );
}
