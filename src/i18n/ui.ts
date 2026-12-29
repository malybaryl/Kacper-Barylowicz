import type { Locale } from '../utils/paths';

export const SOCIAL_LINKS = {
  github: 'https://github.com/malybaryl',
  gitlab: 'https://gitlab.com/malybaryl',
  linkedin: 'https://www.linkedin.com/in/kacperbarylowicz/',
  itchio: 'https://sipmleecodee.itch.io/',
  discord: 'https://discord.com/invite/Htk2nmbRRK',
  email: 'kacper.barylowicz@outlook.com',
  repo: 'https://github.com/malybaryl/Kacper-Barylowicz',
} as const;

export interface ChangelogEntry {
  version: string;
  year: string;
  stack: string;
  summary: string;
}

export interface UiDictionary {
  meta: {
    siteTitle: string;
    siteDescription: string;
    privacyTitle: string;
    privacyDescription: string;
    personName: string;
    personJobTitle: string;
    academicTitle: string;
  };
  skipToContent: string;
  nav: {
    ariaLabel: string;
    brandSrOnly: string;
    menuOpen: string;
    menuClose: string;
    drawerTitle: string;
    pipelineProgressLabel: string;
    links: {
      about: string;
      skills: string;
      experience: string;
      projects: string;
      education: string;
      recommendations: string;
      contact: string;
    };
    themeToggleLabel: string;
    themeShort: {
      dark: string;
      light: string;
    };
    themeNames: {
      dark: string;
      light: string;
    };
    langSwitchLabel: string;
    langSwitchShort: string;
    motionToggleLabel: string;
    motionNames: {
      full: string;
      reduced: string;
      off: string;
    };
    a11yButtonLabel: string;
    a11yButtonShort: string;
  };
  a11y: {
    title: string;
    subtitle: string;
    closeLabel: string;
    fontScaleLabel: string;
    fontScales: {
      '100': string;
      '112': string;
      '125': string;
    };
    highContrastLabel: string;
    highContrastDesc: string;
    dyslexicLabel: string;
    dyslexicDesc: string;
    underlineLinksLabel: string;
    underlineLinksDesc: string;
    motionLabel: string;
    motionOptions: {
      full: string;
      reduced: string;
      off: string;
    };
    resetLabel: string;
  };
  cookies: {
    ariaLabel: string;
    title: string;
    description: string;
    acceptAll: string;
    essentialOnly: string;
    privacyLinkLabel: string;
  };
  footer: {
    copyright: string;
    tagline: string;
    navigationHeading: string;
    socialHeading: string;
    legalHeading: string;
    privacyLink: string;
    cookieSettingsButton: string;
    sourceCodeLabel: string;
    changelog: {
      heading: string;
      toggleLabel: string;
      narrative: string;
      entries: ChangelogEntry[];
    };
  };
  home: {
    badge: string;
    nameHeading: string;
    roleSubtitle: string;
    introParagraph: string;
    ctaProjects: string;
    ctaContact: string;
    foundationCardTitle: string;
    foundationCardDesc: string;
    themeIndicators: {
      darkTitle: string;
      darkDesc: string;
      lightTitle: string;
      lightDesc: string;
    };
    sections: {
      about: { title: string; placeholder: string };
      skills: { title: string; placeholder: string };
      experience: { title: string; placeholder: string };
      projects: { title: string; placeholder: string };
      education: { title: string; placeholder: string };
      recommendations: { title: string; placeholder: string };
      contact: { title: string; placeholder: string };
    };
  };
  privacy: {
    title: string;
    subtitle: string;
    backHome: string;
    noticeTitle: string;
    noticeBody: string;
    cookiesHeading: string;
    tableHeaders: {
      name: string;
      category: string;
      purpose: string;
      duration: string;
    };
    cookieRows: Array<{
      name: string;
      category: string;
      purpose: string;
      duration: string;
    }>;
    manageConsentButton: string;
  };
  consoleEgg: {
    headline: string;
    body: string;
    cta: string;
  };
}

export const UI: Record<Locale, UiDictionary> = {
  pl: {
    meta: {
      siteTitle: 'inż. Kacper Baryłowicz — QA Automation & AI Engineer',
      siteDescription:
        'Portfolio inż. Kacpra Baryłowicza — Junior QA Engineer w CKSource (CKEditor), twórcy automatyzacji AI i systemów testowych.',
      privacyTitle: 'Polityka prywatności i cookies — Kacper Baryłowicz',
      privacyDescription:
        'Informacje o plikach cookies i przetwarzaniu preferencji w portfolio Kacpra Baryłowicza.',
      personName: 'inż. Kacper Baryłowicz',
      personJobTitle: 'Junior QA Engineer — CKSource (CKEditor)',
      academicTitle: 'inż.',
    },
    skipToContent: 'Przejdź do głównej treści',
    nav: {
      ariaLabel: 'Nawigacja główna',
      brandSrOnly: 'Strona główna — Kacper Baryłowicz',
      menuOpen: 'Otwórz menu nawigacji',
      menuClose: 'Zamknij menu nawigacji',
      drawerTitle: 'Nawigacja i ustawienia',
      pipelineProgressLabel: 'Postęp czytania strony',
      links: {
        about: 'O mnie',
        skills: 'Umiejętności',
        experience: 'Doświadczenie',
        projects: 'Projekty',
        education: 'Edukacja',
        recommendations: 'Rekomendacje',
        contact: 'Kontakt',
      },
      themeToggleLabel: 'Przełącz motyw kolorystyczny',
      themeShort: {
        dark: 'SDET',
        light: 'Enterprise',
      },
      themeNames: {
        dark: 'Dark SDET',
        light: 'Light Enterprise',
      },
      langSwitchLabel: 'Switch language to English',
      langSwitchShort: 'EN',
      motionToggleLabel: 'Zmień poziom animacji',
      motionNames: {
        full: 'Animacje: pełne',
        reduced: 'Animacje: ograniczone',
        off: 'Animacje: wyłączone',
      },
      a11yButtonLabel: 'Otwórz panel dostępności',
      a11yButtonShort: 'Dostępność',
    },
    a11y: {
      title: 'Panel dostępności',
      subtitle: 'Dostosuj czytelność, kontrast oraz ruch do swoich preferencji.',
      closeLabel: 'Zamknij panel dostępności',
      fontScaleLabel: 'Rozmiar tekstu',
      fontScales: {
        '100': '100% (domyślny)',
        '112': '112% (większy)',
        '125': '125% (największy)',
      },
      highContrastLabel: 'Wysoki kontrast',
      highContrastDesc: 'Wzmocnione granice i maksymalny kontrast powierzchni oraz tekstu.',
      dyslexicLabel: 'Tryb przyjazny dysleksji',
      dyslexicDesc: 'Czytelniejszy krój pisma oraz zwiększone odstępy między znakami i wierszami.',
      underlineLinksLabel: 'Podkreślaj wszystkie linki',
      underlineLinksDesc: 'Wyraźne podkreślenie każdego odnośnika na stronie.',
      motionLabel: 'Poziom animacji',
      motionOptions: {
        full: 'Pełne',
        reduced: 'Ograniczone',
        off: 'Wyłączone',
      },
      resetLabel: 'Przywróć domyślne',
    },
    cookies: {
      ariaLabel: 'Ustawienia plików cookies',
      title: 'Pliki cookies i preferencje',
      description:
        'Używamy wyłącznie lekkich cookies funkcjonalnych do zapamiętania motywu, języka, animacji i ustawień dostępności. Zero trackerów reklamowych.',
      acceptAll: 'Zaakceptuj wszystkie',
      essentialOnly: 'Tylko niezbędne',
      privacyLinkLabel: 'Polityka prywatności',
    },
    footer: {
      copyright: '© 2026 Kacper Baryłowicz',
      tagline: 'Inżynieria jakości, automatyzacja i praktyczne systemy AI.',
      navigationHeading: 'Sekcje',
      socialHeading: 'Profile i kontakt',
      legalHeading: 'Prywatność i projekt',
      privacyLink: 'Polityka prywatności i cookies',
      cookieSettingsButton: 'Ustawienia cookies',
      sourceCodeLabel: 'Kod źródłowy (GitHub)',
      changelog: {
        heading: 'Historia wersji (v1 → v2 → v3)',
        toggleLabel: 'Pokaż ewolucję portfolio',
        narrative:
          'Wersje v1 i v2 napisałem w całości ręcznie bez wsparcia AI. W v3.0 — widząc, jak szybko rozwija się sztuczna inteligencja — świadomie łączę narzędzia AI z umiejętnościami i warsztatem inżynierskim zdobytymi przez lata samodzielnego pisania kodu.',
        entries: [
          {
            version: 'v1.0',
            year: '2024',
            stack: 'HTML, CSS, Vanilla JS',
            summary: 'Pierwsza ręcznie napisana wizytówka — klasyczny układ statyczny bez AI.',
          },
          {
            version: 'v2.0',
            year: '2025',
            stack: 'OOP JavaScript, Bootstrap 5, JSON i18n',
            summary: 'Ręcznie zakodowana architektura obiektowa z dynamicznym i18n PL/EN i trybem ciemnym.',
          },
          {
            version: 'v3.0',
            year: '2026',
            stack: 'Astro 5, TypeScript, Tailwind CSS v4, WCAG 2.2 AA',
            summary:
              'Architektura SDET × Enterprise, pełna dostępność, dwujęzyczność i współpraca doświadczenia inżynierskiego z narzędziami AI.',
          },
        ],
      },
    },
    home: {
      badge: 'Portfolio v3.0 • Fundament architektury',
      nameHeading: 'inż. Kacper Baryłowicz',
      roleSubtitle: 'Junior QA Engineer w CKSource (CKEditor) • Automatyzacja i AI',
      introParagraph:
        'Łączę rygor inżynierii jakości (SDET) z praktyczną automatyzacją procesów i wdrażaniem rozwiązań AI. Obecnie realizuję studia magisterskie z informatyki na Politechnice Śląskiej.',
      ctaProjects: 'Zobacz projekty',
      ctaContact: 'Skontaktuj się',
      foundationCardTitle: 'Podwójna tożsamość: Dark SDET & Light Enterprise',
      foundationCardDesc:
        'Przełącz motyw w górnym pasku, sprawdź panel dostępności WCAG 2.2 AA oraz 3-poziomową kontrolę animacji.',
      themeIndicators: {
        darkTitle: 'Dark SDET',
        darkDesc: 'Ciemny motyw inżynierski z szmaragdowym akcentem (#10B981) i wysoką czytelnością.',
        lightTitle: 'Light Enterprise',
        lightDesc: 'Jasny, uporządkowany motyw biznesowy z kobaltowym akcentem (#2563EB).',
      },
      sections: {
        about: {
          title: 'O mnie',
          placeholder: 'Sekcja biograficzna i profil inżynierski pojawią się w kolejnym etapie.',
        },
        skills: {
          title: 'Umiejętności',
          placeholder: 'Matryca kompetencji QA, automatyzacji, Python/TS i AI w przygotowaniu.',
        },
        experience: {
          title: 'Doświadczenie',
          placeholder: 'Oś czasu CKSource, Devesol, autoMEE i Giganci Programowania w przygotowaniu.',
        },
        projects: {
          title: 'Projekty',
          placeholder: 'Katalog projektów (w tym praca inżynierska Computer-Use Agent Platform) w przygotowaniu.',
        },
        education: {
          title: 'Edukacja i certyfikaty',
          placeholder: 'Politechnika Śląska (inż., studia magisterskie w trakcie) i certyfikaty w przygotowaniu.',
        },
        recommendations: {
          title: 'Rekomendacje',
          placeholder: 'Listy referencyjne (Devesol, autoMEE) i opinie współpracowników w przygotowaniu.',
        },
        contact: {
          title: 'Kontakt',
          placeholder: 'Formularz kontaktowy i bezpośrednie kanały komunikacji w przygotowaniu.',
        },
      },
    },
    privacy: {
      title: 'Polityka prywatności i cookies',
      subtitle: 'Przejrzyste zasady zapisu Twoich preferencji w tym portfolio.',
      backHome: 'Wróć na stronę główną',
      noticeTitle: 'Wersja robocza polityki prywatności',
      noticeBody:
        'Pełna treść polityki prywatności zgodna z RODO (w tym informacje o formularzu kontaktowym) zostanie uzupełniona w kolejnym etapie budowy v3.0. Już teraz strona nie używa żadnych skryptów śledzących ani reklamowych.',
      cookiesHeading: 'Używane pliki cookies',
      tableHeaders: {
        name: 'Nazwa',
        category: 'Kategoria',
        purpose: 'Cel',
        duration: 'Ważność',
      },
      cookieRows: [
        {
          name: 'kb_consent',
          category: 'Niezbędne',
          purpose: 'Zapamiętuje Twój wybór zgody na pliki cookies.',
          duration: '12 miesięcy',
        },
        {
          name: 'kb_theme',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje wybrany motyw (Dark SDET / Light Enterprise).',
          duration: '12 miesięcy',
        },
        {
          name: 'kb_lang',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje preferowany język interfejsu (PL / EN).',
          duration: '12 miesięcy',
        },
        {
          name: 'kb_motion',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje wybrany poziom animacji (pełne / ograniczone / wyłączone).',
          duration: '12 miesięcy',
        },
        {
          name: 'kb_a11y',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje ustawienia panelu dostępności (rozmiar tekstu, kontrast, dysleksja, podkreślenia).',
          duration: '12 miesięcy',
        },
      ],
      manageConsentButton: 'Zmień ustawienia cookies',
    },
    consoleEgg: {
      headline: 'Cześć, Inspektorku! Zaglądasz pod maskę portfolio v3.0',
      body: 'Skoro sprawdzasz DevTools — pewnie cenisz czysty kod, testy i dobrą architekturę tak samo jak ja.',
      cta: 'Odezwij się: kacper.barylowicz@outlook.com | https://github.com/malybaryl',
    },
  },
  en: {
    meta: {
      siteTitle: 'Kacper Baryłowicz, B.Eng. — QA Automation & AI Engineer',
      siteDescription:
        'Portfolio of Kacper Baryłowicz, B.Eng. — Junior QA Engineer at CKSource (CKEditor), AI automation developer, and quality engineering enthusiast.',
      privacyTitle: 'Privacy & Cookies Policy — Kacper Baryłowicz',
      privacyDescription:
        'Details on functional cookies and preference handling in Kacper Baryłowicz’s portfolio.',
      personName: 'Kacper Baryłowicz, B.Eng.',
      personJobTitle: 'Junior QA Engineer — CKSource (CKEditor)',
      academicTitle: 'B.Eng.',
    },
    skipToContent: 'Skip to main content',
    nav: {
      ariaLabel: 'Primary navigation',
      brandSrOnly: 'Home — Kacper Baryłowicz',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
      drawerTitle: 'Navigation & settings',
      pipelineProgressLabel: 'Page reading progress',
      links: {
        about: 'About',
        skills: 'Skills',
        experience: 'Experience',
        projects: 'Projects',
        education: 'Education',
        recommendations: 'Recommendations',
        contact: 'Contact',
      },
      themeToggleLabel: 'Switch color theme',
      themeShort: {
        dark: 'SDET',
        light: 'Enterprise',
      },
      themeNames: {
        dark: 'Dark SDET',
        light: 'Light Enterprise',
      },
      langSwitchLabel: 'Przełącz język na polski',
      langSwitchShort: 'PL',
      motionToggleLabel: 'Change animation level',
      motionNames: {
        full: 'Motion: full',
        reduced: 'Motion: reduced',
        off: 'Motion: off',
      },
      a11yButtonLabel: 'Open accessibility panel',
      a11yButtonShort: 'Accessibility',
    },
    a11y: {
      title: 'Accessibility panel',
      subtitle: 'Customize readability, contrast, and motion to fit your needs.',
      closeLabel: 'Close accessibility panel',
      fontScaleLabel: 'Text size',
      fontScales: {
        '100': '100% (default)',
        '112': '112% (larger)',
        '125': '125% (largest)',
      },
      highContrastLabel: 'High contrast',
      highContrastDesc: 'Stronger borders and maximum surface-to-text contrast.',
      dyslexicLabel: 'Dyslexia-friendly mode',
      dyslexicDesc: 'High-legibility typeface with increased letter spacing and line height.',
      underlineLinksLabel: 'Underline all links',
      underlineLinksDesc: 'Force visible underlines on every hyperlink across the site.',
      motionLabel: 'Animation level',
      motionOptions: {
        full: 'Full',
        reduced: 'Reduced',
        off: 'Off',
      },
      resetLabel: 'Reset to defaults',
    },
    cookies: {
      ariaLabel: 'Cookie preferences',
      title: 'Cookies & preferences',
      description:
        'We only use lightweight functional cookies to remember your theme, language, motion, and accessibility settings. Zero ad trackers.',
      acceptAll: 'Accept all',
      essentialOnly: 'Essential only',
      privacyLinkLabel: 'Privacy policy',
    },
    footer: {
      copyright: '© 2026 Kacper Baryłowicz',
      tagline: 'Quality engineering, automation, and practical AI systems.',
      navigationHeading: 'Sections',
      socialHeading: 'Profiles & contact',
      legalHeading: 'Privacy & project',
      privacyLink: 'Privacy & cookies policy',
      cookieSettingsButton: 'Cookie settings',
      sourceCodeLabel: 'Source code (GitHub)',
      changelog: {
        heading: 'Version history (v1 → v2 → v3)',
        toggleLabel: 'View portfolio evolution',
        narrative:
          'Versions v1 and v2 were written completely by hand without AI. In v3.0 — seeing how rapidly AI is advancing — I deliberately combine AI tools with the engineering skills and craft built through years of writing code myself.',
        entries: [
          {
            version: 'v1.0',
            year: '2024',
            stack: 'HTML, CSS, Vanilla JS',
            summary: 'First hand-crafted static portfolio built from scratch without AI.',
          },
          {
            version: 'v2.0',
            year: '2025',
            stack: 'OOP JavaScript, Bootstrap 5, JSON i18n',
            summary: 'Hand-coded object-oriented architecture with dynamic PL/EN i18n and dark mode.',
          },
          {
            version: 'v3.0',
            year: '2026',
            stack: 'Astro 5, TypeScript, Tailwind CSS v4, WCAG 2.2 AA',
            summary:
              'SDET × Enterprise dual-theme architecture, full accessibility, bilingual routing, and engineering craft paired with AI tooling.',
          },
        ],
      },
    },
    home: {
      badge: 'Portfolio v3.0 • Architecture Foundation',
      nameHeading: 'Kacper Baryłowicz, B.Eng.',
      roleSubtitle: 'Junior QA Engineer at CKSource (CKEditor) • Automation & AI',
      introParagraph:
        'Combining quality engineering rigor (SDET) with practical workflow automation and AI systems. Currently pursuing an M.Sc. in Computer Science at the Silesian University of Technology.',
      ctaProjects: 'Explore projects',
      ctaContact: 'Get in touch',
      foundationCardTitle: 'Dual Identity: Dark SDET & Light Enterprise',
      foundationCardDesc:
        'Switch themes in the top bar, test the WCAG 2.2 AA accessibility panel, and toggle 3-level motion controls.',
      themeIndicators: {
        darkTitle: 'Dark SDET',
        darkDesc: 'Engineering-focused dark palette with emerald accent (#10B981) and crisp contrast.',
        lightTitle: 'Light Enterprise',
        lightDesc: 'Clean business-ready light palette with cobalt accent (#2563EB).',
      },
      sections: {
        about: {
          title: 'About',
          placeholder: 'Biography and engineering profile section coming in the next milestone.',
        },
        skills: {
          title: 'Skills',
          placeholder: 'QA automation, Python/TypeScript, and AI engineering matrix coming soon.',
        },
        experience: {
          title: 'Experience',
          placeholder: 'Career timeline (CKSource, Devesol, autoMEE, Coding Giants) coming soon.',
        },
        projects: {
          title: 'Projects',
          placeholder: 'Project showcase (including the Computer-Use Agent Platform thesis) coming soon.',
        },
        education: {
          title: 'Education & Certifications',
          placeholder: 'Silesian University of Technology (B.Eng., M.Sc. in progress) and certificates coming soon.',
        },
        recommendations: {
          title: 'Recommendations',
          placeholder: 'Reference letters (Devesol, autoMEE) and colleague endorsements coming soon.',
        },
        contact: {
          title: 'Contact',
          placeholder: 'Contact form and direct communication channels coming soon.',
        },
      },
    },
    privacy: {
      title: 'Privacy & Cookies Policy',
      subtitle: 'Transparent overview of how preferences are stored on this portfolio.',
      backHome: 'Back to home',
      noticeTitle: 'Draft privacy notice',
      noticeBody:
        'The complete GDPR privacy policy (including contact form processing details) will be finalized in an upcoming v3.0 milestone. This site already runs with zero advertising or third-party tracking scripts.',
      cookiesHeading: 'Cookies used on this site',
      tableHeaders: {
        name: 'Name',
        category: 'Category',
        purpose: 'Purpose',
        duration: 'Retention',
      },
      cookieRows: [
        {
          name: 'kb_consent',
          category: 'Essential',
          purpose: 'Stores your cookie consent decision.',
          duration: '12 months',
        },
        {
          name: 'kb_theme',
          category: 'Functional',
          purpose: 'Remembers your selected theme (Dark SDET / Light Enterprise).',
          duration: '12 months',
        },
        {
          name: 'kb_lang',
          category: 'Functional',
          purpose: 'Remembers your preferred language (PL / EN).',
          duration: '12 months',
        },
        {
          name: 'kb_motion',
          category: 'Functional',
          purpose: 'Remembers your chosen animation level (full / reduced / off).',
          duration: '12 months',
        },
        {
          name: 'kb_a11y',
          category: 'Functional',
          purpose: 'Remembers accessibility panel preferences (text size, contrast, dyslexia mode, underlines).',
          duration: '12 months',
        },
      ],
      manageConsentButton: 'Manage cookie settings',
    },
    consoleEgg: {
      headline: 'Hey Inspector! Peeking under the hood of Portfolio v3.0',
      body: 'If you open DevTools on portfolios, you probably care about clean code, QA, and solid architecture as much as I do.',
      cta: 'Say hi: kacper.barylowicz@outlook.com | https://github.com/malybaryl',
    },
  },
};

export function getUi(locale: Locale): UiDictionary {
  return UI[locale];
}
