// Spending trend — the first chart on Overview. Monthly spending bars for
// a range ending at the selected month, with the monthly average as a
// dashed line. Collapses to a one-line strip (mini bars + average) via the
// chevron at the right edge; range and collapsed state are remembered.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '../components/Card';
import { SegmentedControl } from '../components/SegmentedControl';
import { Amount, CURRENCY_SYMBOL } from '../components/Amount';
import { IconButton } from '../components/IconButton';
import { Icon } from '../components/Icon';
import { Donut } from './Charts';
import { monthOf, shiftMonth } from '../lib/months';
import type { Currency, Entry } from '../lib/types';

export type TrendRange = '6m' | 'ytd' | '1y' | '3y';
const RANGES: { value: TrendRange; label: string }[] = [
  { value: '6m', label: '6M' }, { value: 'ytd', label: 'YTD' }, { value: '1y', label: '1Y' }, { value: '3y', label: '3Y' },
];
const RANGE_TEXT: Record<TrendRange, string> = { '6m': 'Last 6 months', ytd: 'Year to date', '1y': 'Last 12 months', '3y': 'Last 3 years' };
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LS_RANGE = 'sl.trend.range';
const LS_COLLAPSED = 'sl.trend.collapsed';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

export function rangeMonths(range: TrendRange, end: string): string[] {
  const first = range === 'ytd' ? `${end.slice(0, 4)}-01`
    : shiftMonth(end, range === '6m' ? -5 : range === '1y' ? -11 : -35);
  const out: string[] = [];
  for (let m = first; m <= end; m = shiftMonth(m, 1)) out.push(m);
  return out;
}

const monthName = (m: string) => `${MONTH_SHORT[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;

function compact(v: number, currency: Currency): string {
  const sym = CURRENCY_SYMBOL[currency];
  if (v >= 1e6) return `${sym}${+(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${sym}${+(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}k`;
  return `${sym}${Math.round(v)}`;
}

export function SpendTrend({ allEntries, month, currency }: { allEntries: Entry[]; month: string; currency: Currency }) {
  const [range, setRange] = useState<TrendRange>(() => (RANGES.some((r) => r.value === read(LS_RANGE)) ? read(LS_RANGE) as TrendRange : '6m'));
  const [collapsed, setCollapsed] = useState(() => read(LS_COLLAPSED) === '1');
  const [view, setView] = useState<'trend' | 'share'>('trend');
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => write(LS_RANGE, range), [range]);
  useEffect(() => write(LS_COLLAPSED, collapsed ? '1' : '0'), [collapsed]);
  useEffect(() => { setPicked(null); setHover(null); }, [range, month]);

  const months = useMemo(() => rangeMonths(range, month), [range, month]);
  const spent = useMemo(() => allEntries.filter((e) => e.kind === 'expense' && e.date.slice(0, 7) >= months[0] && e.date.slice(0, 7) <= month), [allEntries, months, month]);
  const values = useMemo(() => {
    const idx = new Map(months.map((m, i) => [m, i]));
    const v = months.map(() => 0);
    spent.forEach((e) => { const i = idx.get(monthOf(e.date)); if (i != null) v[i] += e.amount; });
    return v;
  }, [spent, months]);
  const byCategory = useMemo(() => spent.reduce<Record<string, number>>((a, e) => { a[e.category] = (a[e.category] || 0) + e.amount; return a; }, {}), [spent]);

  const total = values.reduce((s, v) => s + v, 0);
  // Average only over months since tracking started, so a 3Y view with
  // two months of data isn't diluted by 34 empty months.
  const firstUsed = values.findIndex((v) => v > 0);
  const active = firstUsed < 0 ? 0 : values.length - firstUsed;
  const avg = active ? total / active : 0;
  const sel = hover ?? picked ?? values.length - 1;

  const toggle = (
    <IconButton label={collapsed ? 'Expand spending trend' : 'Collapse spending trend'} size="sm" onClick={() => setCollapsed((c) => !c)}>
      <span style={{ display: 'inline-flex', transform: `rotate(${collapsed ? 90 : -90}deg)`, transition: 'transform 180ms var(--ease-standard)' }}>
        <Icon name="chevron-right" size={16} />
      </span>
    </IconButton>
  );

  if (collapsed) {
    return (
      <Card padding="sm" style={{ padding: '10px 10px 10px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="sl-title" style={{ flexShrink: 0 }}>Spending</span>
          <MiniBars values={values} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {RANGES.find((r) => r.value === range)!.label} avg <Amount value={avg} size="xs" currency={currency} decimals={0} />/mo
          </span>
          {toggle}
        </div>
      </Card>
    );
  }

  return (
    <Card padding="md">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <span className="sl-title">Spending</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <SegmentedControl size="sm" options={RANGES} value={range} onChange={(v) => setRange(v as TrendRange)} />
          {toggle}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
        <Stat label={RANGE_TEXT[range]} value={<Amount value={total} size="sm" currency={currency} decimals={0} />} />
        <Stat label="Avg / month" value={<Amount value={avg} size="sm" currency={currency} decimals={0} />} />
        <Stat label={monthName(months[sel])} value={<Amount value={values[sel]} size="sm" currency={currency} decimals={0} />}
          note={avg > 0 && values[sel] > 0 ? `${values[sel] >= avg ? '+' : '−'}${Math.round(Math.abs(values[sel] / avg - 1) * 100)}% vs avg` : undefined} />
      </div>

      {total === 0 ? (
        <div style={{ textAlign: 'center', padding: '28px 0', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>No spending in this range yet.</div>
      ) : view === 'trend' ? (
        <TrendBars months={months} values={values} avg={avg} sel={sel} onPick={setPicked} onHover={setHover} currency={currency} />
      ) : (
        <Donut byCategory={byCategory} total={total} currency={currency} />
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
        <SegmentedControl size="sm" options={[{ value: 'trend', label: 'By month' }, { value: 'share', label: 'By category' }]} value={view} onChange={(v) => setView(v as 'trend' | 'share')} />
      </div>
    </Card>
  );
}

function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
      {value}
      <span style={{ fontSize: 11, color: 'var(--text-muted)', minHeight: 14 }}>{note}</span>
    </div>
  );
}

function TrendBars({ months, values, avg, sel, onPick, onHover, currency }: {
  months: string[]; values: number[]; avg: number; sel: number; onPick: (i: number) => void; onHover: (i: number | null) => void; currency: Currency;
}) {
  // Draw at the real pixel width so 11px labels stay 11px on phones too.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = months.length;
  const H = 140, TOP = 16, LBL = 20;
  const max = Math.max(...values, avg, 1) * 1.08;
  const slot = W / n;
  const gap = Math.min(slot * 0.3, n > 24 ? 2 : 10);
  const bw = Math.max(slot - gap, 2);
  const y = (v: number) => TOP + H - (v / max) * H;
  const avgY = y(avg);
  // Labels: up to a year, as many months as fit (counting back from the
  // newest); for 3Y, each January as 'YY plus the newest month.
  const step = Math.max(1, Math.ceil(30 / slot));
  const label = (i: number) => {
    const m = months[i];
    const short = MONTH_SHORT[Number(m.slice(5)) - 1];
    if (n > 12) return i === n - 1 ? short : m.endsWith('-01') && i < n - 2 ? `'${m.slice(2, 4)}` : '';
    return (n - 1 - i) % step === 0 ? short : '';
  };

  return (
    <div ref={box}>
    <svg width={W} height={TOP + H + LBL} viewBox={`0 0 ${W} ${TOP + H + LBL}`} role="img" aria-label="Monthly spending" onMouseLeave={() => onHover(null)} style={{ display: 'block', width: '100%', touchAction: 'pan-y' }}>
      <line x1={0} x2={W} y1={TOP + H} y2={TOP + H} stroke="var(--border)" strokeWidth={1} />
      {values.map((v, i) => {
        const h = v > 0 ? Math.max(TOP + H - y(v), 3) : 0;
        const x = i * slot + (slot - bw) / 2;
        const on = i === sel;
        return (
          <g key={months[i]} onClick={() => onPick(i)} onMouseEnter={() => onHover(i)} style={{ cursor: 'pointer' }}>
            <rect x={i * slot} y={0} width={slot} height={TOP + H} fill="transparent" />
            {v > 0
              ? <rect x={x} y={TOP + H - h} width={bw} height={h} rx={Math.min(4, bw / 3)} fill={on ? 'var(--accent)' : 'var(--ink-300)'} style={{ transition: 'fill 120ms' }} />
              : <rect x={x} y={TOP + H - 2} width={bw} height={2} rx={1} fill="var(--ink-200)" />}
            {label(i) && (
              <text x={i === 0 ? 0 : i === n - 1 ? W : i * slot + slot / 2} y={TOP + H + 15} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}
                style={{ font: `${on ? 600 : 400} 11px var(--font-sans)`, fill: on ? 'var(--text-primary)' : 'var(--ink-400)' }}>{label(i)}</text>
            )}
          </g>
        );
      })}
      {avg > 0 && (
        <g pointerEvents="none">
          <line x1={0} x2={W} y1={avgY} y2={avgY} stroke="var(--ink-400)" strokeWidth={1} strokeDasharray="4 4" />
          <text x={W - 2} y={avgY - 5} textAnchor="end" style={{ font: '500 11px var(--font-sans)', fill: 'var(--ink-500)' }}>avg {compact(avg, currency)}</text>
        </g>
      )}
    </svg>
    </div>
  );
}

function MiniBars({ values }: { values: number[] }) {
  const n = values.length, W = 120, H = 22;
  const max = Math.max(...values, 1);
  const slot = W / n, bw = Math.max(slot - (n > 24 ? 1 : 2), 1);
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" style={{ flex: 1, minWidth: 40, maxWidth: 160 }}>
      {values.map((v, i) => {
        const h = v > 0 ? Math.max((v / max) * H, 2) : 1;
        return <rect key={i} x={i * slot + (slot - bw) / 2} y={H - h} width={bw} height={h} rx={1} fill={i === n - 1 ? 'var(--accent)' : 'var(--ink-300)'} />;
      })}
    </svg>
  );
}
