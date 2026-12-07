// Category share donut — hand-rolled SVG, monotone ink + one teal accent.
// Used by the Spending card's "By category" view.
import { Amount } from '../components/Amount';
import type { Currency } from '../lib/types';

// Largest slice gets the teal; the rest descend through the ink ramp.
const SLICE_COLORS = ['var(--teal-500)', 'var(--ink-900)', 'var(--ink-600)', 'var(--ink-400)', 'var(--ink-300)', 'var(--ink-200)'];

function polar(cx: number, cy: number, r: number, angle: number): [number, number] {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx: number, cy: number, r: number, start: number, end: number): string {
  const [x1, y1] = polar(cx, cy, r, start);
  const [x2, y2] = polar(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}

// ── Donut: category share over the range ────────────────────────
export function Donut({ byCategory, total, currency }: { byCategory: Record<string, number>; total: number; currency: Currency }) {
  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  // Group everything past the 5th slice into "Other" so the ring stays readable.
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((s, [, v]) => s + v, 0);
  const slices = rest > 0 ? [...top, ['Other +', rest] as [string, number]] : top;

  let angle = 0;
  const size = 180, cx = size / 2, cy = size / 2, r = 66, stroke = 26;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Category share">
        {slices.map(([cat, val], i) => {
          const sweep = (val / total) * 360;
          const start = angle + 1, end = angle + Math.max(sweep - 1, 0.5);
          angle += sweep;
          if (sweep >= 359.5) {
            return <circle key={cat} cx={cx} cy={cy} r={r} fill="none" stroke={SLICE_COLORS[i]} strokeWidth={stroke} />;
          }
          return <path key={cat} d={arcPath(cx, cy, r, start, end)} fill="none" stroke={SLICE_COLORS[i % SLICE_COLORS.length]} strokeWidth={stroke} />;
        })}
        <text x={cx} y={cy - 4} textAnchor="middle" style={{ font: '500 11px var(--font-mono)', fill: 'var(--ink-400)', }}>Total</text>
        <text x={cx} y={cy + 16} textAnchor="middle" style={{ font: '600 15px var(--font-mono)', fill: 'var(--ink-900)' }}>
          {Math.round(total).toLocaleString('en-US')}
        </text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 180, flex: 1 }}>
        {slices.map(([cat, val], i) => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: SLICE_COLORS[i % SLICE_COLORS.length], flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat}</span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{Math.round((val / total) * 100)}%</span>
            <Amount value={val} size="xs" currency={currency} />
          </div>
        ))}
      </div>
    </div>
  );
}
