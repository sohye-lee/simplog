import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Currency } from '../lib/types';

export const CURRENCY_SYMBOL: Record<Currency, string> = { KRW: '₩', USD: '$', EUR: '€', JPY: '¥', GBP: '£' };

/**
 * Amount — the core money figure of SimplyLog. Renders a number as a
 * tabular, right-alignable currency figure. This is the single most
 * repeated element in the product, so it lives as a primitive.
 */
export interface AmountProps {
  value?: number;
  currency?: Currency;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  signed?: boolean;
  emphasis?: 'normal' | 'muted' | 'accent';
  decimals?: number;
  /** Digits roll like an odometer when the value changes (headline figures only). */
  roll?: boolean;
  style?: CSSProperties;
}

export function Amount({
  value = 0,
  currency = 'USD',
  size = 'md',
  signed = false,
  emphasis = 'normal',
  decimals,
  roll = false,
  style = {},
}: AmountProps) {
  const sym = CURRENCY_SYMBOL[currency] || '';
  const zeroDecimals = currency === 'KRW' || currency === 'JPY';
  const frac = decimals != null ? decimals : (zeroDecimals ? 0 : 2);

  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: frac, maximumFractionDigits: frac });
  const sign = value < 0 ? '−' : signed ? '+' : '';

  const sizes = {
    xl: { fontSize: 'var(--text-3xl)', weight: 600, symScale: 0.5 },
    lg: { fontSize: 'var(--text-2xl)', weight: 600, symScale: 0.55 },
    md: { fontSize: 'var(--text-lg)', weight: 500, symScale: 0.7 },
    sm: { fontSize: 'var(--text-md)', weight: 500, symScale: 0.8 },
    xs: { fontSize: 'var(--text-sm)', weight: 500, symScale: 0.85 },
  };
  const s = sizes[size] || sizes.md;

  const color = emphasis === 'muted' ? 'var(--text-muted)'
    : emphasis === 'accent' ? 'var(--text-accent)'
    : 'var(--text-primary)';

  return (
    <span style={{
      fontFamily: 'var(--font-mono)',
      fontSize: s.fontSize,
      fontWeight: s.weight,
      color,
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: 'var(--tracking-tight)',
      whiteSpace: 'nowrap',
      lineHeight: 1,
      ...style,
    }}>
      {sign}
      <span style={{ fontSize: `${s.symScale}em`, color: emphasis === 'accent' ? 'inherit' : 'var(--text-secondary)', marginRight: '0.05em', fontWeight: s.weight }}>{sym}</span>
      {roll ? <Rolling text={formatted} /> : formatted}
    </span>
  );
}

// ── Odometer ─────────────────────────────────────────────────────
// A transparent copy of the text sets width, baseline and what screen
// readers / copy-paste see; the rolling columns are laid over it.
// Columns are keyed from the right so ones stay ones when the number
// gains a digit. No animation on first paint — only on change.
const LH = 1.15; // em; tall enough that Inter digits never clip

function Rolling({ text }: { text: string }) {
  const [live, setLive] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => setLive(true)); return () => cancelAnimationFrame(r); }, []);
  const chars = text.split('');
  return (
    <span style={{ position: 'relative', display: 'inline-block', lineHeight: LH }}>
      <span style={{ color: 'transparent' }}>{text}</span>
      <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', overflow: 'hidden', pointerEvents: 'none', userSelect: 'none' }}>
        {chars.map((ch, i) => {
          const k = chars.length - i;
          if (!/\d/.test(ch)) return <span key={`s${k}`}>{ch}</span>;
          return (
            <span key={`d${k}`} style={{ display: 'inline-block', height: `${LH}em` }}>
              <span style={{
                display: 'flex', flexDirection: 'column',
                transform: `translateY(${-Number(ch) * LH}em)`,
                transition: live ? `transform ${520 + k * 40}ms cubic-bezier(0.2, 0.9, 0.25, 1)` : 'none',
              }}>
                {DIGITS.map((d) => <span key={d} style={{ height: `${LH}em` }}>{d}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

