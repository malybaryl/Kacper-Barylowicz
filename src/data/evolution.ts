import type { Locale } from '../utils/paths';
import { SOCIAL_LINKS } from '../i18n/ui';

export interface EvolutionVersion {
  id: 'v1' | 'v2' | 'v3';
  version: string;
  period: string;
  methodologyBadge: string;
  stack: string[];
  summary: string;
  image?: string;
  imageAlt?: string;
  imageDark?: string;
  imageDarkAlt?: string;
  imageLight?: string;
  imageLightAlt?: string;
  isCurrent?: boolean;
  branchName: string;
  branchHref: string;
}

export interface EvolutionContent {
  badge: string;
  heading: string;
  subtitle: string;
  currentBadge: string;
  branchLabel: string;
  openExternalSrOnly: string;
  caseStudyCta: string;
  versions: EvolutionVersion[];
}

const REPO_TREE_BASE = `${SOCIAL_LINKS.repo}/tree`;

export const EVOLUTION_DATA: Record<Locale, EvolutionContent> = {
  pl: {
    badge: 'Ewolucja projektu',
    heading: 'Jak zmieniało się to portfolio (v1 → v2 → v3)',
    subtitle:
      'Pierwsze dwie wersje napisałem całkowicie ręcznie, bez pomocy AI. W trzeciej łączę doświadczenie zdobyte przez lata programowania z narzędziami AI, bo tak zmienia się dziś praca inżyniera.',
    currentBadge: 'Aktualna wersja',
    branchLabel: 'Gałąź',
    openExternalSrOnly: '(otwiera się w nowej karcie)',
    caseStudyCta: 'Zobacz pełny opis projektu Portfolio v3.0',
    versions: [
      {
        id: 'v1',
        version: 'v1.0',
        period: '2024–2025',
        methodologyBadge: 'Ręcznie, bez AI',
        stack: ['HTML', 'CSS', 'Vanilla JS'],
        summary:
          'Pierwsza wersja napisana od zera ręcznie, bez wsparcia AI. Prosta statyczna wizytówka skupiona na podstawach layoutu i czystego JavaScriptu.',
        image: '/img/projects/portfolio-evolution/portfolio-v1.webp',
        imageAlt:
          'Zrzut ekranu Portfolio v1.0 z lat 2024–2025 napisanego ręcznie w czystym HTML, CSS i JavaScript',
        branchName: 'version-1.0',
        branchHref: `${REPO_TREE_BASE}/version-1.0`,
      },
      {
        id: 'v2',
        version: 'v2.0',
        period: '2025',
        methodologyBadge: 'Ręcznie, bez AI',
        stack: ['Bootstrap 5', 'OOP JS', 'JSON i18n'],
        summary:
          'Druga odsłona również napisana w całości ręcznie, bez AI. Doszła struktura obiektowa w JS, dynamiczne przełączanie PL/EN z plików JSON oraz tryb ciemny.',
        image: '/img/projects/portfolio-evolution/portfolio-v2.webp',
        imageAlt:
          'Zrzut ekranu Portfolio v2.0 z 2025 roku zbudowanego ręcznie w Bootstrap 5, obiektowym JavaScript i JSON i18n',
        branchName: 'new-version-2.0',
        branchHref: `${REPO_TREE_BASE}/new-version-2.0`,
      },
      {
        id: 'v3',
        version: 'v3.0',
        period: '2026',
        methodologyBadge: 'Warsztat + narzędzia AI',
        isCurrent: true,
        stack: ['Astro 5', 'TypeScript', 'Tailwind v4', 'GSAP / Lenis'],
        summary:
          'Trzecia wersja powstała z połączenia kilku lat samodzielnego pisania kodu z narzędziami AI. Pełna dostępność WCAG 2.2 AA, dwa motywy, trasy PL/EN i podstrony projektów.',
        imageDark: '/img/projects/portfolio-evolution/portfolio-v3-dark.webp',
        imageDarkAlt:
          'Zrzut ekranu Portfolio v3.0 (2026) w motywie ciemnym zbudowanego w Astro 5, TypeScript i Tailwind CSS v4',
        imageLight: '/img/projects/portfolio-evolution/portfolio-v3-light.webp',
        imageLightAlt:
          'Zrzut ekranu Portfolio v3.0 (2026) w motywie jasnym zbudowanego w Astro 5, TypeScript i Tailwind CSS v4',
        branchName: 'master',
        branchHref: `${REPO_TREE_BASE}/master`,
      },
    ],
  },
  en: {
    badge: 'Portfolio Evolution',
    heading: 'How this portfolio evolved (v1 → v2 → v3)',
    subtitle:
      'I wrote the first two versions completely by hand without AI. For v3, I paired years of hands-on programming experience with AI tools to keep pace with how software engineering is changing.',
    currentBadge: 'Current version',
    branchLabel: 'Branch',
    openExternalSrOnly: '(opens in a new tab)',
    caseStudyCta: 'Read the full Portfolio v3.0 case study',
    versions: [
      {
        id: 'v1',
        version: 'v1.0',
        period: '2024–2025',
        methodologyBadge: 'Hand-coded, no AI',
        stack: ['HTML', 'CSS', 'Vanilla JS'],
        summary:
          'First version written from scratch by hand without AI. A static personal site focused on layout fundamentals and plain JavaScript.',
        image: '/img/projects/portfolio-evolution/portfolio-v1.webp',
        imageAlt:
          'Screenshot of Portfolio v1.0 (2024–2025) hand-coded in vanilla HTML, CSS, and JavaScript',
        branchName: 'version-1.0',
        branchHref: `${REPO_TREE_BASE}/version-1.0`,
      },
      {
        id: 'v2',
        version: 'v2.0',
        period: '2025',
        methodologyBadge: 'Hand-coded, no AI',
        stack: ['Bootstrap 5', 'OOP JS', 'JSON i18n'],
        summary:
          'Second version also coded completely by hand without AI. Added object-oriented JS modules, JSON-driven PL/EN switching, and dark mode.',
        image: '/img/projects/portfolio-evolution/portfolio-v2.webp',
        imageAlt:
          'Screenshot of Portfolio v2.0 (2025) hand-coded with Bootstrap 5, OOP JavaScript, and JSON i18n',
        branchName: 'new-version-2.0',
        branchHref: `${REPO_TREE_BASE}/new-version-2.0`,
      },
      {
        id: 'v3',
        version: 'v3.0',
        period: '2026',
        methodologyBadge: 'Craft + AI tools',
        isCurrent: true,
        stack: ['Astro 5', 'TypeScript', 'Tailwind v4', 'GSAP / Lenis'],
        summary:
          'Third version built by combining years of hands-on programming experience with AI tools. Ships WCAG 2.2 AA accessibility, dual themes, PL/EN routes, and project case studies.',
        imageDark: '/img/projects/portfolio-evolution/portfolio-v3-dark.webp',
        imageDarkAlt:
          'Screenshot of Portfolio v3.0 (2026) in Dark theme built with Astro 5, TypeScript, and Tailwind CSS v4',
        imageLight: '/img/projects/portfolio-evolution/portfolio-v3-light.webp',
        imageLightAlt:
          'Screenshot of Portfolio v3.0 (2026) in Light theme built with Astro 5, TypeScript, and Tailwind CSS v4',
        branchName: 'master',
        branchHref: `${REPO_TREE_BASE}/master`,
      },
    ],
  },
};

export function getEvolutionData(locale: Locale): EvolutionContent {
  return EVOLUTION_DATA[locale];
}
