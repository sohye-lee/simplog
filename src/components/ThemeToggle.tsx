// Sun / moon button: flips light ⇄ dark from whatever is showing now
// (including "system"). Used in the app header and on the landing page.
import { Icon } from './Icon';
import { resolveTheme } from '../lib/theme';
import type { ThemePref } from '../lib/types';

export function ThemeToggle({ theme, onTheme }: { theme: ThemePref; onTheme: (t: ThemePref) => void }) {
  const dark = resolveTheme(theme) === 'dark';
  return (
    <button className="sl-theme-toggle" onClick={() => onTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <span key={dark ? 'sun' : 'moon'}><Icon name={dark ? 'sun' : 'moon'} size={19} /></span>
    </button>
  );
}
