// Light / dark mode. The user's choice (System / Light / Dark) lives in
// AppState.theme (synced with the account) and is mirrored to
// localStorage 'sl.theme' so index.html can apply it before first paint.
// The resolved mode goes on <html data-theme>, which tokens.css keys on.
import { useEffect } from 'react';
import type { ThemePref } from './types';

const KEY = 'sl.theme';
const media = () => window.matchMedia?.('(prefers-color-scheme: dark)');

export function resolveTheme(pref: ThemePref = 'system'): 'light' | 'dark' {
  return pref === 'dark' || (pref === 'system' && media()?.matches) ? 'dark' : 'light';
}

function apply(pref: ThemePref) {
  const mode = resolveTheme(pref);
  document.documentElement.dataset.theme = mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#0E0E10' : '#F7F7F8');
  try { localStorage.setItem(KEY, pref); } catch { /* private mode */ }
}

/** Keep <html data-theme> in step with the preference (and the OS, when "system"). */
export function useTheme(pref: ThemePref = 'system') {
  useEffect(() => {
    apply(pref);
    if (pref !== 'system') return;
    const m = media();
    const onChange = () => apply('system');
    m?.addEventListener('change', onChange);
    return () => m?.removeEventListener('change', onChange);
  }, [pref]);
}
