export type ConsentState = 'all' | 'essential' | null;
export type ThemeMode = 'dark' | 'light';
export type MotionMode = 'full' | 'reduced' | 'off';
export type FontScale = '100' | '112' | '125';

export interface A11yPreferences {
  contrast: 'normal' | 'high';
  dyslexic: boolean;
  fontScale: FontScale;
  underlineLinks: boolean;
}

export const COOKIE_NAMES = {
  consent: 'kb_consent',
  theme: 'kb_theme',
  lang: 'kb_lang',
  motion: 'kb_motion',
  a11y: 'kb_a11y',
  musicVolume: 'kb_music_volume',
  musicEnabled: 'kb_music_enabled',
} as const;

export const DEFAULT_A11Y: A11yPreferences = {
  contrast: 'normal',
  dyslexic: false,
  fontScale: '100',
  underlineLinks: false,
};

const ONE_YEAR_SECONDS = 31536000;

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

export function setCookie(name: string, value: string, maxAgeSeconds = ONE_YEAR_SECONDS): void {
  if (typeof document === 'undefined') return;
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax; max-age=${maxAgeSeconds}${secure}`;
}

export function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; path=/; SameSite=Lax; max-age=0`;
}

export function getConsent(): ConsentState {
  const val = getCookie(COOKIE_NAMES.consent);
  if (val === 'all' || val === 'essential') return val;
  return null;
}

export function hasFullConsent(): boolean {
  return getConsent() === 'all';
}

export function readCurrentThemeFromDom(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function readCurrentMotionFromDom(): MotionMode {
  if (typeof document === 'undefined') return 'full';
  const val = document.documentElement.dataset.motion;
  if (val === 'reduced' || val === 'off') return val;
  return 'full';
}

export function readCurrentA11yFromDom(): A11yPreferences {
  if (typeof document === 'undefined') return { ...DEFAULT_A11Y };
  const ds = document.documentElement.dataset;
  const fontScale: FontScale =
    ds.fontScale === '112' || ds.fontScale === '125' ? ds.fontScale : '100';
  return {
    contrast: ds.contrast === 'high' ? 'high' : 'normal',
    dyslexic: ds.dyslexic === 'true',
    fontScale,
    underlineLinks: ds.underlineLinks === 'true',
  };
}

export function applyTheme(theme: ThemeMode, persist = true): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;

  if (persist && hasFullConsent()) {
    setCookie(COOKIE_NAMES.theme, theme);
  }

  window.dispatchEvent(new CustomEvent('kb:theme-change', { detail: { theme } }));
}

export function applyMotion(motion: MotionMode, persist = true): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.motion = motion;

  if (persist && hasFullConsent()) {
    setCookie(COOKIE_NAMES.motion, motion);
  }

  window.dispatchEvent(new CustomEvent('kb:motion-change', { detail: { motion } }));
}

export function applyA11y(prefs: A11yPreferences, persist = true): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.contrast = prefs.contrast;
  root.dataset.dyslexic = prefs.dyslexic ? 'true' : 'false';
  root.dataset.fontScale = prefs.fontScale;
  root.dataset.underlineLinks = prefs.underlineLinks ? 'true' : 'false';

  if (persist && hasFullConsent()) {
    setCookie(COOKIE_NAMES.a11y, JSON.stringify(prefs));
  }

  window.dispatchEvent(new CustomEvent('kb:a11y-change', { detail: prefs }));
}

export function persistLanguageChoice(locale: 'pl' | 'en'): void {
  if (hasFullConsent()) {
    setCookie(COOKIE_NAMES.lang, locale);
  }
}

export function setConsent(state: 'all' | 'essential'): void {
  setCookie(COOKIE_NAMES.consent, state);

  if (state === 'essential') {
    deleteCookie(COOKIE_NAMES.theme);
    deleteCookie(COOKIE_NAMES.lang);
    deleteCookie(COOKIE_NAMES.motion);
    deleteCookie(COOKIE_NAMES.a11y);
    deleteCookie(COOKIE_NAMES.musicVolume);
    deleteCookie(COOKIE_NAMES.musicEnabled);
  } else {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'pl';
    setCookie(COOKIE_NAMES.theme, readCurrentThemeFromDom());
    setCookie(COOKIE_NAMES.motion, readCurrentMotionFromDom());
    setCookie(COOKIE_NAMES.a11y, JSON.stringify(readCurrentA11yFromDom()));
    setCookie(COOKIE_NAMES.lang, lang);
  }

  window.dispatchEvent(new CustomEvent('kb:consent-change', { detail: { consent: state } }));
}

export function openCookieBanner(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('kb:open-cookie-banner'));
}
