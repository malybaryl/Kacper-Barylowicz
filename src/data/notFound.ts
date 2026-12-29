import type { Locale } from '../utils/paths';

export interface NotFoundCopy {
  pageTitle: string;
  pageDescription: string;
  statusBadge: string;
  heading: string;
  explanation: string;
  stackLabel: string;
  expectedLine: string;
  receivedPrefix: string;
  retryCta: string;
  homeCta: string;
  bilingualFallbackHint: string;
}

export const NOT_FOUND_COPY: Record<Locale, NotFoundCopy> = {
  pl: {
    pageTitle: '404 · Test Failed — Kacper Baryłowicz',
    pageDescription:
      'Strona nie została znaleziona (404). AssertionError: oczekiwano istniejącej ścieżki w portfolio Kacpra Baryłowicza.',
    statusBadge: 'FAIL · 404',
    heading: 'AssertionError: expected route to exist, received 404',
    explanation:
      'Asercja routera nie przeszła — szukana strona nie istnieje, została przeniesiona albo adres zawiera literówkę.',
    stackLabel: 'Ślad stosu (stack trace)',
    expectedLine: 'Expected: 200 OK (valid portfolio route)',
    receivedPrefix: 'Received: 404 Not Found',
    retryCta: 'Ponów próbę',
    homeCta: 'Wróć na stronę główną',
    bilingualFallbackHint: 'Route not found — return to the homepage or retry.',
  },
  en: {
    pageTitle: '404 · Test Failed — Kacper Baryłowicz',
    pageDescription:
      'Page not found (404). AssertionError: expected route to exist in Kacper Baryłowicz’s portfolio.',
    statusBadge: 'FAIL · 404',
    heading: 'AssertionError: expected route to exist, received 404',
    explanation:
      'The router assertion failed — the page you requested does not exist, was moved, or the URL contains a typo.',
    stackLabel: 'Stack trace',
    expectedLine: 'Expected: 200 OK (valid portfolio route)',
    receivedPrefix: 'Received: 404 Not Found',
    retryCta: 'Retry',
    homeCta: 'Back to Home',
    bilingualFallbackHint: 'Nie znaleziono strony — wróć na stronę główną lub ponów próbę.',
  },
};

export function getNotFoundCopy(locale: Locale): NotFoundCopy {
  return NOT_FOUND_COPY[locale];
}
