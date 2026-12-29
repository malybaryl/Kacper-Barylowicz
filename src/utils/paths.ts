export type Locale = 'pl' | 'en';

export const DEFAULT_LOCALE: Locale = 'pl';
export const SUPPORTED_LOCALES: readonly Locale[] = ['pl', 'en'] as const;

const EXTERNAL_PROTOCOL_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * Returns the normalized Astro base path without a trailing slash
 * (e.g. "/Kacper-Barylowicz" or "" when served from domain root).
 */
export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL ?? '/';
  if (!raw || raw === '/') return '';
  return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

/**
 * Prefixes an internal path with the configured Astro base path.
 * Leaves external URLs, protocol links (mailto:, tel:), and pure hash anchors untouched.
 */
export function withBase(path: string): string {
  const base = getBasePath();
  if (!path) return base ? `${base}/` : '/';

  if (path.startsWith('#') || EXTERNAL_PROTOCOL_RE.test(path)) {
    return path;
  }

  if (base && (path === base || path.startsWith(`${base}/`))) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

/**
 * Strips the configured Astro base path from a pathname, returning a root-relative path.
 */
export function stripBase(pathname: string): string {
  const base = getBasePath();
  if (base && (pathname === base || pathname.startsWith(`${base}/`))) {
    const stripped = pathname.slice(base.length);
    return stripped || '/';
  }
  return pathname || '/';
}

/**
 * Builds a locale-aware URL preserving subpaths and hash fragments,
 * respecting Astro's `prefixDefaultLocale: false` routing.
 */
export function getLocalePath(path: string, locale: Locale): string {
  if (EXTERNAL_PROTOCOL_RE.test(path)) {
    return path;
  }

  let routePart = path;
  let hashPart = '';

  const hashIdx = path.indexOf('#');
  if (hashIdx !== -1) {
    routePart = path.slice(0, hashIdx);
    hashPart = path.slice(hashIdx);
  }

  let cleanRoute = stripBase(routePart || '/');
  if (!cleanRoute.startsWith('/')) {
    cleanRoute = `/${cleanRoute}`;
  }

  // Strip existing /en locale prefix to obtain canonical route
  if (cleanRoute === '/en' || cleanRoute === '/en/') {
    cleanRoute = '/';
  } else if (cleanRoute.startsWith('/en/')) {
    cleanRoute = cleanRoute.slice(3);
  }

  if (locale === 'en') {
    const enPath = cleanRoute === '/' ? '/en/' : `/en${cleanRoute}`;
    return `${withBase(enPath)}${hashPart}`;
  }

  return `${withBase(cleanRoute)}${hashPart}`;
}

/**
 * Builds a fully qualified absolute URL for canonical, hreflang, and Open Graph metadata.
 */
export function getAbsoluteUrl(path: string, site?: URL): string {
  const origin = site ? site.origin : 'https://malybaryl.github.io';
  const resolved = withBase(path);
  return new URL(resolved, origin).toString();
}
