// Animated SimplyLog mark: the coin rests at an angle, spins two full turns,
// settles, and repeats. Saving an entry (COIN_FLIP_EVENT) interrupts this
// with a quick, snappy flip that lands back on the resting pose.
// Frames are written straight into the <g> (no React re-renders). Honors
// prefers-reduced-motion and pauses in hidden tabs.
import { useEffect, useRef } from 'react';
import { coinMarkup, COIN_REST } from '../lib/coin';
import { COIN_FLIP_EVENT } from '../lib/feedback';

const SPIN_MS = 1500;   // idle: two turns
const FLIP_MS = 750;    // on save: about one fast turn
const REST_MS = 3800;   // standing still between spins
const FIRST_MS = 1200;  // delay before the first spin
const TURN = Math.PI * 2;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// quick start, slight overshoot, settle — feels like a flick
const easeOutBack = (t: number) => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export function CoinLogo({ size = 28, animate = true }: { size?: number; animate?: boolean }) {
  const g = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = g.current;
    if (!el) return;
    el.innerHTML = coinMarkup(COIN_REST);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduce) return;

    let raf = 0;
    let timer = 0;
    let stopped = false;
    let angle = 0; // turned so far, relative to the resting pose

    const draw = () => { el.innerHTML = coinMarkup(COIN_REST + angle); };

    // Rotate from the current angle to `to` over `ms`, then rest and idle-spin again.
    const tween = (to: number, ms: number, ease: (t: number) => number) => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      const from = angle;
      const start = performance.now();
      const frame = (now: number) => {
        if (stopped) return;
        const t = Math.min(1, (now - start) / ms);
        angle = from + (to - from) * ease(t);
        draw();
        if (t < 1) raf = requestAnimationFrame(frame);
        else { angle = 0; timer = window.setTimeout(idle, REST_MS); }
      };
      raf = requestAnimationFrame(frame);
    };

    const idle = () => {
      if (stopped) return;
      if (document.hidden) { timer = window.setTimeout(idle, REST_MS); return; }
      tween(2 * TURN, SPIN_MS, easeInOut);
    };

    const flip = () => {
      if (stopped || document.hidden) return;
      // land on the next resting pose at least ~one turn ahead
      let to = Math.ceil(angle / TURN) * TURN;
      if (to - angle < TURN * 0.75) to += TURN;
      tween(to, FLIP_MS, easeOutBack);
    };

    timer = window.setTimeout(idle, FIRST_MS);
    window.addEventListener(COIN_FLIP_EVENT, flip);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener(COIN_FLIP_EVENT, flip);
    };
  }, [animate]);

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <g ref={g} />
    </svg>
  );
}
