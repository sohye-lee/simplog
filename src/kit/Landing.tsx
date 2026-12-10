// Web landing page for signed-out visitors: what SimplyLog is, a tiny live
// demo, the free-until-launch offer and planned pricing, a tip jar, and the
// sign-in sheet. The native apps keep the plain SignInScreen instead
// (App Store rules: no outside payments or donation links in the app).
import { useEffect, useState } from 'react';
import { Amount } from '../components/Amount';
import { CoinLogo } from '../components/CoinLogo';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { AuthForm } from './AuthForm';
import { celebrateSave } from '../lib/feedback';
import { DONATE_URL, EARLY_BIRD, EARLY_BIRD_CUTOFF, FREE_UNTIL, PACK_SIZE, PRICE_PACK, PRICE_PER_UPLOAD } from '../lib/plans';
import { resolveTheme } from '../lib/theme';
import type { ThemePref } from '../lib/types';
import './landing.css';

// ── Live demo: entries get "logged" one by one, the total rolls ─────
const DEMO = [
  { note: 'Oat latte', cat: 'Food', amount: 5.25 },
  { note: 'Groceries', cat: 'Food', amount: 62.4 },
  { note: 'Subway fare', cat: 'Transport', amount: 2.9 },
  { note: 'Phone bill', cat: 'Bills', amount: 45 },
  { note: 'Movie night', cat: 'Entertainment', amount: 18.5 },
];
const BASE = 1184.35; // what's already spent this month in the demo
const BARS = [0.62, 0.8, 0.55, 0.92, 0.7, 0.5];

function DemoPhone() {
  // n = how many demo entries have been logged; cycles through DEMO forever,
  // starting over (total rolls back down) every two laps.
  const LAP = DEMO.length * 2;
  const [n, setN] = useState(3);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setN((x) => (x >= LAP ? 3 : x + 1));
      celebrateSave(); // the nav coin flips with each "save"
    }, 2400);
    return () => clearInterval(id);
  }, [LAP]);
  const at = (i: number) => DEMO[i % DEMO.length];
  let total = BASE;
  for (let i = 0; i < n; i++) total += at(i).amount;
  const latest = [0, 1, 2].map((k) => ({ id: n - 1 - k, ...at(n - 1 - k) }));
  const thisMonth = Math.min(1, 0.4 + n * 0.06);

  return (
    <div className="lp-phone" aria-hidden="true">
      <div className="lp-phone-top">
        <CoinLogo size={22} animate={false} />
        <span>December</span>
      </div>
      <div className="lp-phone-card">
        <div className="lp-dim">Spent this month</div>
        <Amount value={total} size="xl" currency="USD" roll style={{ fontSize: 34 }} />
        <div className="lp-bars">
          {BARS.map((h, i) => <span key={i} style={{ height: `${h * 100}%` }} />)}
          <span className="lp-bar-now" style={{ height: `${thisMonth * 100}%` }} />
        </div>
      </div>
      <div className="lp-phone-card lp-list">
        {latest.map((e) => (
          <div key={e.id} className="lp-row">
            <span className="lp-chip">{e.cat[0]}</span>
            <span className="lp-row-note">{e.note}<small>{e.cat}</small></span>
            <Amount value={-e.amount} size="sm" currency="USD" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Sign-in sheet ────────────────────────────────────────────────────
function AuthSheet({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="lp-sheet-backdrop" onClick={onClose}>
      <div className="lp-sheet" role="dialog" aria-modal="true" aria-label="Sign in or create an account" onClick={(e) => e.stopPropagation()}>
        <button className="lp-sheet-close" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center', marginBottom: 22 }}>
          <CoinLogo size={48} />
          <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: '-0.02em' }}>Welcome to SimplyLog</div>
          <div className="lp-dim" style={{ fontSize: 14 }}>New or returning — same door. We'll email you a 6-digit code.</div>
        </div>
        <Card padding="lg"><AuthForm /></Card>
        <div className="lp-dim" style={{ fontSize: 12, textAlign: 'center', marginTop: 14 }}>
          No password, no bank login. <a href="/privacy">Privacy policy</a>
        </div>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────
export function Landing({ theme, onTheme }: { theme: ThemePref; onTheme: (t: ThemePref) => void }) {
  const [authOpen, setAuthOpen] = useState(false);
  const open = () => setAuthOpen(true);

  return (
    <div className="lp">
      <nav className="lp-nav">
        <div className="lp-wrap lp-nav-in">
          <a href="/" className="lp-brand"><CoinLogo size={30} /><span>SimplyLog</span></a>
          <div className="lp-nav-actions">
            <ThemeToggle theme={theme} onTheme={onTheme} />
            <button className="lp-link" onClick={open}>Log in</button>
            <button className="lp-btn lp-btn-sm" onClick={open}>Get started</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="lp-wrap lp-hero">
        <div className="lp-hero-text">
          <div className="lp-pill"><span className="lp-dot" />Free forever · No ads</div>
          <h1>Where did my money go?<br /><em>Now you'll know.</em></h1>
          <p className="lp-lead">
            SimplyLog is a calm little expense tracker. Log what you spend in a couple of taps,
            and see your month at a glance — no bank login, no ads, no lectures.
          </p>
          <div className="lp-cta-row">
            <button className="lp-btn" onClick={open}>Start logging — it's free</button>
            <span className="lp-dim">Web, iPhone & Android</span>
          </div>
          <p className="lp-early">Join before {EARLY_BIRD_CUTOFF} and get <b>{EARLY_BIRD}</b>.</p>
        </div>
        <DemoPhone />
      </header>

      {/* Three ideas */}
      <section className="lp-wrap lp-features">
        <Feature icon="plus" title="Log it in seconds" body="Amount, category, done. Repeat bills fill themselves in every month." />
        <Feature icon="chart" title="See the shape of it" body="Monthly bars, a 3-year trend, and where it all went — without spreadsheets." />
        <Feature icon="file-down" title="Bring your statements" body="Drop in a bank or card export and SimplyLog sorts it for you. Review, then import." />
        <Feature icon="repeat" title="Yours, everywhere" body="Syncs across phone and web. Export to CSV or Excel any time — your data stays yours." />
      </section>

      {/* Pricing — full-bleed teal, Robinhood-style color block */}
      <section className="lp-teal">
        <div className="lp-wrap">
          <h2>Free. Really.</h2>
          <p className="lp-teal-lead">
            Logging, charts, sync and export are free forever — no ads, no subscription.
            Only statement uploads cost a little, because each one uses AI. And those are free too until <b>{FREE_UNTIL}</b>.
          </p>
          <div className="lp-early-card">
            <span className="lp-early-badge">Early bird</span>
            <span>Sign up before <b>{EARLY_BIRD_CUTOFF}</b> and get <b>{EARLY_BIRD}</b> on us.</span>
          </div>
          <div className="lp-plans">
            <Plan name="SimplyLog" price="$0" unit="forever" items={['Unlimited logging', 'Charts & 3-year trends', 'Sync across devices', 'CSV & Excel export', 'No ads, ever']} />
            <Plan name="Statement uploads" price={PRICE_PER_UPLOAD} unit="per upload" note={`or ${PACK_SIZE} for ${PRICE_PACK}`} tag="No subscription" featured
              items={['Bank or card CSV, Excel or PDF', 'Sorted by AI — you review first', `Free until ${FREE_UNTIL}`]} />
          </div>
          <p className="lp-teal-note">Upload prices start March 2027 and may change before then. You only pay when you choose to upload.</p>
        </div>
      </section>

      {/* Tip jar */}
      <section className="lp-wrap lp-coffee">
        <div className="lp-coffee-cup" aria-hidden="true">☕</div>
        <div>
          <h3>Made by one person, with care.</h3>
          <p className="lp-dim">If SimplyLog saves you a headache, a coffee keeps it going — and keeps it free a little longer.</p>
        </div>
        {DONATE_URL
          ? <a className="lp-btn lp-btn-ghost" href={DONATE_URL} target="_blank" rel="noopener noreferrer">Buy me a coffee</a>
          : <span className="lp-btn lp-btn-ghost" aria-disabled="true" title="Tip jar opening soon">Tip jar opening soon</span>}
      </section>

      {/* Final CTA */}
      <section className="lp-wrap lp-final">
        <CoinLogo size={72} />
        <h2>Start today. It takes ten seconds.</h2>
        <button className="lp-btn" onClick={open}>Get started</button>
      </section>

      <footer className="lp-wrap lp-foot">
        <span>© 2026 SimplyLog</span>
        <span><a href="/privacy">Privacy</a> · <a href="/support">Support</a></span>
      </footer>

      {authOpen && <AuthSheet onClose={() => setAuthOpen(false)} />}
    </div>
  );
}

function Feature({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="lp-feature">
      <span className="lp-feature-icon"><Icon name={icon} size={20} /></span>
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}

function Plan({ name, price, unit, note, tag, items, featured }: { name: string; price: string; unit: string; note?: string; tag?: string; items: string[]; featured?: boolean }) {
  return (
    <div className={`lp-plan${featured ? ' lp-plan-featured' : ''}`}>
      {tag && <span className="lp-plan-tag">{tag}</span>}
      <div className="lp-plan-name">{name}</div>
      <div className="lp-plan-price">{price}<small> {unit}</small></div>
      {note && <div className="lp-plan-note">{note}</div>}
      <ul>{items.map((i) => <li key={i}><Icon name="check" size={16} />{i}</li>)}</ul>
    </div>
  );
}

// Light ⇄ dark. Flips from whatever is showing now (incl. "system").
function ThemeToggle({ theme, onTheme }: { theme: ThemePref; onTheme: (t: ThemePref) => void }) {
  const dark = resolveTheme(theme) === 'dark';
  return (
    <button className="lp-theme" onClick={() => onTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <span key={dark ? 'sun' : 'moon'} className="lp-theme-icon"><Icon name={dark ? 'sun' : 'moon'} size={19} /></span>
    </button>
  );
}
