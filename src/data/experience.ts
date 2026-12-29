import type { Locale } from '../utils/paths';

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  workMode: string;
  isCurrent?: boolean;
  logo: string;
  logoAlt: string;
  summary: string;
  highlights: string[];
  tags: string[];
  referenceLetter?: {
    href: string;
    label: string;
    ariaLabel: string;
  };
}

export interface ExperienceContent {
  stageNumber: string;
  stageSlug: string;
  title: string;
  subtitle: string;
  currentBadge: string;
  roles: ExperienceItem[];
}

export const EXPERIENCE_DATA: Record<Locale, ExperienceContent> = {
  pl: {
    stageNumber: '04',
    stageSlug: 'unit',
    title: 'Doświadczenie zawodowe',
    subtitle: 'Od uczenia programowania i automatyzacji AI po architekturę DevOps i inżynierię jakości w CKEditor.',
    currentBadge: 'Obecnie',
    roles: [
      {
        id: 'cksource',
        company: 'CKSource (CKEditor)',
        role: 'Junior QA Engineer',
        period: 'Sie 2026 – Obecnie',
        workMode: 'Zdalnie',
        isCurrent: true,
        logo: '/img/experience/ckeditor.webp',
        logoAlt: 'Logo CKSource CKEditor',
        summary:
          'Zapewnianie wysokiej jakości ekosystemu CKEditor oraz usług CKEditor Cloud Services poprzez połączenie testów automatycznych, testowania manualnego i weryfikacji procesów wydawniczych.',
        highlights: [
          'Projektowanie i utrzymanie testów automatycznych oraz manualnych dla produktów CKEditor i Cloud Services.',
          'Weryfikacja konwerterów dokumentów (Export to PDF / Word, Import from Word) oraz jakości wydań produkcyjnych.',
          'Praca z potokami CI/CD (GitHub Actions, CircleCI, GitLab CI) oraz środowiskami chmurowymi AWS i Azure.',
          'Wykorzystanie Playwright, TypeScript/JavaScript, Jest, Postman/API oraz narzędzi AI (Codex, Claude) do przyspieszania analizy i automatyzacji.',
        ],
        tags: [
          'Playwright',
          'TypeScript',
          'JavaScript',
          'Jest',
          'Postman / API',
          'GitHub Actions',
          'CircleCI',
          'GitLab CI',
          'AWS',
          'Azure',
          'Codex',
          'Claude',
        ],
      },
      {
        id: 'devesol',
        company: 'Devesol sp. z o.o.',
        role: 'Software & DevOps Engineer',
        period: 'Mar 2026 – Sie 2026',
        workMode: 'Kontrakt / Freelance · Zdalnie',
        logo: '/img/experience/devesol.webp',
        logoAlt: 'Logo Devesol sp. z o.o.',
        summary:
          'Wsparcie techniczne, konsulting architektoniczny oraz dostarczanie produkcyjnych aplikacji webowych, infrastruktury CI/CD i systemów konwersacyjnych AI.',
        highlights: [
          'Przywództwo techniczne i doradztwo architektoniczne przy budowie dedykowanego systemu enterprise TMS/MES (FastAPI + Vue.js).',
          'Konfiguracja serwerów Ubuntu/Debian, konteneryzacja Docker, reverse proxy Nginx oraz wdrożenia zero-downtime w GitHub Actions.',
          'Implementacja asystentów konwersacyjnych AI opartych o Typebot, n8n oraz PostgreSQL z wyszukiwaniem wektorowym.',
          'Wdrożenie monitoringu i obserwowalności (autorski error-tracking, Beszel, skrypty Bash), szyfrowanych backupów off-site baz danych oraz integracji API (PrestaShop, CRM).',
        ],
        tags: [
          'FastAPI',
          'Vue.js',
          'Docker',
          'Nginx',
          'GitHub Actions',
          'Typebot',
          'n8n',
          'PostgreSQL',
          'Beszel',
          'Bash',
          'PrestaShop API',
        ],
        referenceLetter: {
          href: '/docs/Kacper-Barylowicz-list-referencyjny-devesol.pdf',
          label: 'List referencyjny (PDF)',
          ariaLabel: 'Otwórz list referencyjny z Devesol sp. z o.o. (PDF w nowej karcie)',
        },
      },
      {
        id: 'automee',
        company: 'autoMEE',
        role: 'Junior AI & Automation Support',
        period: 'Lut 2025 – Gru 2025',
        workMode: 'Kontrakt / Freelance · Zdalnie',
        logo: '/img/experience/automee.webp',
        logoAlt: 'Logo autoMEE',
        summary:
          'Projektowanie i wdrażanie automatyzacji procesów biznesowych, chatbotów AI oraz integracji danych dla międzynarodowych klientów B2B.',
        highlights: [
          'Obsługa międzynarodowych projektów B2B dla klientów z Wielkiej Brytanii, Polski i Ukrainy.',
          'Budowa chatbotów w Voiceflow oraz zautomatyzowanych lejków lead-generation w GoHighLevel.',
          'Tworzenie potoków integracyjnych n8n i Zapier łączących PrestaShop, Saldeo oraz Google Drive/Sheets.',
          'Realizacja rozwiązań RPA, dedykowanego web scrapingu oraz administracja serwerami Linux (SSH/VNC, VPN).',
        ],
        tags: [
          'Voiceflow',
          'GoHighLevel',
          'n8n',
          'Zapier',
          'RPA',
          'Web Scraping',
          'Linux',
          'SSH / VPN',
          'PrestaShop',
          'Saldeo',
        ],
        referenceLetter: {
          href: '/docs/Kacper-Barylowicz-list-referencyjny-automee.pdf',
          label: 'List referencyjny (PDF)',
          ariaLabel: 'Otwórz list referencyjny z autoMEE (PDF w nowej karcie)',
        },
      },
      {
        id: 'giganci',
        company: 'Giganci Programowania',
        role: 'Trener Programowania',
        period: 'Sty 2025 – Lip 2025',
        workMode: 'Prowadzenie zajęć',
        logo: '/img/experience/giganci-programowania.webp',
        logoAlt: 'Logo Giganci Programowania',
        summary:
          'Prowadzenie kursów i mentoringu z podstaw programowania dla młodych adeptów IT, łączące dydaktykę z praktycznym pisaniem kodu.',
        highlights: [
          'Prowadzenie warsztatów z języków Python oraz Scratch z naciskiem na algorytmiczne myślenie.',
          'Projektowanie indywidualnych ścieżek rozwoju dopasowanych do tempa i celów uczniów.',
          'Rozwój kompetencji komunikacyjnych, prezentacyjnych i tłumaczenia złożonych zagadnień technicznych w przystępny sposób.',
        ],
        tags: ['Python', 'Scratch', 'Mentoring', 'Dydaktyka', 'Komunikacja'],
      },
    ],
  },
  en: {
    stageNumber: '04',
    stageSlug: 'unit',
    title: 'Work Experience',
    subtitle: 'From teaching programming and AI automation to DevOps architecture and quality engineering at CKEditor.',
    currentBadge: 'Current',
    roles: [
      {
        id: 'cksource',
        company: 'CKSource (CKEditor)',
        role: 'Junior QA Engineer',
        period: 'Aug 2026 – Present',
        workMode: 'Remote',
        isCurrent: true,
        logo: '/img/experience/ckeditor.webp',
        logoAlt: 'CKSource CKEditor logo',
        summary:
          'Ensuring release reliability across the CKEditor ecosystem and CKEditor Cloud Services through automated testing, exploratory QA, and CI/CD quality verification.',
        highlights: [
          'Designing and maintaining automated and manual test coverage for CKEditor and Cloud Services.',
          'Validating document converters (Export to PDF / Word, Import from Word) and release quality.',
          'Working across CI/CD pipelines (GitHub Actions, CircleCI, GitLab CI) and cloud environments (AWS, Azure).',
          'Leveraging Playwright, TypeScript/JavaScript, Jest, Postman/API, and AI tooling (Codex, Claude) to scale test engineering.',
        ],
        tags: [
          'Playwright',
          'TypeScript',
          'JavaScript',
          'Jest',
          'Postman / API',
          'GitHub Actions',
          'CircleCI',
          'GitLab CI',
          'AWS',
          'Azure',
          'Codex',
          'Claude',
        ],
      },
      {
        id: 'devesol',
        company: 'Devesol sp. z o.o.',
        role: 'Software & DevOps Engineer',
        period: 'Mar 2026 – Aug 2026',
        workMode: 'Contract / Freelance · Remote',
        logo: '/img/experience/devesol.webp',
        logoAlt: 'Devesol sp. z o.o. logo',
        summary:
          'Technical leadership, architecture consulting, and end-to-end delivery of custom enterprise web platforms, DevOps automation, and conversational AI.',
        highlights: [
          'Provided technical leadership and architecture consulting for a custom enterprise TMS/MES platform (FastAPI + Vue.js).',
          'Built Ubuntu/Debian + Docker + Nginx infrastructure with zero-downtime GitHub Actions deployments.',
          'Delivered conversational AI workflows powered by Typebot, n8n, and PostgreSQL with vector search.',
          'Set up observability (custom error tracking, Beszel, Bash), encrypted off-site database backups, and API integrations (PrestaShop, CRM).',
        ],
        tags: [
          'FastAPI',
          'Vue.js',
          'Docker',
          'Nginx',
          'GitHub Actions',
          'Typebot',
          'n8n',
          'PostgreSQL',
          'Beszel',
          'Bash',
          'PrestaShop API',
        ],
        referenceLetter: {
          href: '/docs/Kacper-Barylowicz-list-referencyjny-devesol.pdf',
          label: 'Reference Letter (PDF)',
          ariaLabel: 'Open Devesol sp. z o.o. reference letter PDF in a new tab',
        },
      },
      {
        id: 'automee',
        company: 'autoMEE',
        role: 'Junior AI & Automation Support',
        period: 'Feb 2025 – Dec 2025',
        workMode: 'Contract / Freelance · Remote',
        logo: '/img/experience/automee.webp',
        logoAlt: 'autoMEE logo',
        summary:
          'Delivered AI chatbots, business process automations, and reliable data pipelines for international B2B clients.',
        highlights: [
          'Supported international B2B clients across the UK, Poland, and Ukraine.',
          'Built conversational Voiceflow chatbots and automated GoHighLevel lead-generation workflows.',
          'Engineered n8n and Zapier integration pipelines connecting PrestaShop, Saldeo, and Google Drive/Sheets.',
          'Implemented RPA workflows, custom web scraping, and managed Linux servers (SSH/VNC, VPN).',
        ],
        tags: [
          'Voiceflow',
          'GoHighLevel',
          'n8n',
          'Zapier',
          'RPA',
          'Web Scraping',
          'Linux',
          'SSH / VPN',
          'PrestaShop',
          'Saldeo',
        ],
        referenceLetter: {
          href: '/docs/Kacper-Barylowicz-list-referencyjny-automee.pdf',
          label: 'Reference Letter (PDF)',
          ariaLabel: 'Open autoMEE reference letter PDF in a new tab',
        },
      },
      {
        id: 'giganci',
        company: 'Giganci Programowania',
        role: 'Programming Trainer',
        period: 'Jan 2025 – Jul 2025',
        workMode: 'Teaching & Mentoring',
        logo: '/img/experience/giganci-programowania.webp',
        logoAlt: 'Giganci Programowania logo',
        summary:
          'Mentored aspiring programmers through hands-on coding courses focused on strong problem-solving fundamentals.',
        highlights: [
          'Taught Python and Scratch courses emphasizing computational thinking and clean coding habits.',
          'Tailored custom learning paths to individual student pace and technical goals.',
          'Strengthened clear technical communication and pedagogical skills by breaking down complex topics.',
        ],
        tags: ['Python', 'Scratch', 'Mentoring', 'Pedagogy', 'Communication'],
      },
    ],
  },
};

export function getExperienceData(locale: Locale): ExperienceContent {
  return EXPERIENCE_DATA[locale];
}
