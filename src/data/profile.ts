import type { Locale } from '../utils/paths';

export interface ProfileMetric {
  id: string;
  target: number;
  suffix?: string;
  label: string;
  detail: string;
}

export interface ProfilePassion {
  id: string;
  label: string;
}

export interface ProfileContent {
  hero: {
    stageNumber: string;
    stageSlug: string;
    terminalPrompt: string;
    terminalCommand: string;
    terminalStatus: string;
    name: string;
    role: string;
    positioning: string;
    valueStatement: string;
    location: string;
    portraitAlt: string;
    ctaProjects: string;
    ctaCvLabel: string;
    ctaCvPl: string;
    ctaCvEn: string;
    ctaCvPlAria: string;
    ctaCvEnAria: string;
    ctaContact: string;
    quoteHeading: string;
    nextQuoteLabel: string;
    quoteCounterPrefix: string;
  };
  about: {
    stageNumber: string;
    stageSlug: string;
    title: string;
    subtitle: string;
    paragraphs: string[];
    passionsHeading: string;
    passions: ProfilePassion[];
    video: {
      youtubeId: string;
      heading: string;
      title: string;
      durationBadge: string;
      playLabel: string;
      privacyNote: string;
      iframeTitle: string;
    };
    metricsHeading: string;
    metrics: ProfileMetric[];
  };
}

export const CV_PATHS = {
  pl: '/docs/Kacper-Barylowicz-CV-PL.pdf',
  en: '/docs/Kacper-Barylowicz-CV-EN.pdf',
} as const;

export const PROFILE_DATA: Record<Locale, ProfileContent> = {
  pl: {
    hero: {
      stageNumber: '01',
      stageSlug: 'checkout',
      terminalPrompt: '$',
      terminalCommand: 'npx playwright test --project=kacper',
      terminalStatus: 'PASS',
      name: 'inż. Kacper Baryłowicz',
      role: 'Junior QA Engineer @ CKSource (CKEditor)',
      positioning: 'QA Automation / SDET · DevOps & Cloud · AI Engineering',
      valueStatement:
        'Piszę testy automatyczne, konfiguruję potoki CI/CD i wdrażam praktyczne narzędzia AI. W codziennej pracy łączę QA z doświadczeniem w backendzie i DevOps.',
      location: 'Katowice, PL · Zdalnie / Hybrydowo',
      portraitAlt: 'Portret inż. Kacpra Baryłowicza',
      ctaProjects: 'Zobacz projekty',
      ctaCvLabel: 'Pobierz CV',
      ctaCvPl: 'CV (PL)',
      ctaCvEn: 'CV (EN)',
      ctaCvPlAria: 'Pobierz CV w języku polskim (PDF, otwiera się w nowej karcie)',
      ctaCvEnAria: 'Pobierz CV w języku angielskim (PDF, otwiera się w nowej karcie)',
      ctaContact: 'Kontakt',
      quoteHeading: 'Inspiracje inżynierskie',
      nextQuoteLabel: 'Następny cytat',
      quoteCounterPrefix: 'Cytat',
    },
    about: {
      stageNumber: '02',
      stageSlug: 'install',
      title: 'O mnie',
      subtitle: 'Testowanie oprogramowania w CKEditor, automatyzacje AI i własna infrastruktura Linux.',
      paragraphs: [
        'Na co dzień pracuję jako Junior QA Engineer w CKSource (CKEditor). Zajmuję się jakością wydań, testami automatycznymi i manualnymi oraz niezawodnością usług chmurowych i konwerterów dokumentów.',
        'Wcześniej tworzyłem aplikacje webowe, konfiguracje DevOps i automatyzacje AI dla klientów z Polski i zagranicy (Devesol, autoMEE), a także prowadziłem zajęcia z programowania w Gigantach Programowania. Dzięki pracy po stronie developmentu, infrastruktury i testów patrzę na produkt całościowo: od kodu i architektury, przez wdrożenie, aż po monitoring.',
        'Ukończyłem studia inżynierskie z informatyki na Politechnice Śląskiej (tytuł inż.), a obecnie robię magisterkę na Uniwersytecie Śląskim w Katowicach. Po godzinach prowadzę domowy homelab na Linuksie, rozwijam inteligentny dom, drukuję w 3D, tworzę małe gry i buduję własne workflow z agentami AI.',
      ],
      passionsHeading: 'Poza pracą',
      passions: [
        { id: 'homelab', label: 'Homelab & serwery Linux' },
        { id: 'smarthome', label: 'Smart Home' },
        { id: '3dprint', label: 'Druk 3D' },
        { id: 'gamedev', label: 'Game Dev' },
        { id: 'ai-workflows', label: 'Workflow AI' },
      ],
      video: {
        youtubeId: 'apWtpNXUQeg',
        heading: 'Wideo-wizytówka',
        title: 'Poznaj mnie w 2 minuty (PL)',
        durationBadge: 'YouTube · PL',
        playLabel: 'Odtwórz wideo-wizytówkę (YouTube, tryb bez ciasteczek)',
        privacyNote:
          'Kliknięcie ładuje odtwarzacz YouTube w trybie rozszerzonej prywatności (youtube-nocookie.com). Zero zewnętrznych cookies przed odtworzeniem.',
        iframeTitle: 'Wideo-wizytówka: inż. Kacper Baryłowicz (PL)',
      },
      metricsHeading: 'Kluczowe liczby',
      metrics: [
        {
          id: 'years',
          target: 5,
          suffix: '+',
          label: 'lat kodowania',
          detail: 'budowania aplikacji, narzędzi i automatyzacji',
        },
        {
          id: 'projects',
          target: 15,
          suffix: '+',
          label: 'projektów',
          detail: 'wdrożeń komercyjnych, open-source i akademickich',
        },
        {
          id: 'recommendations',
          target: 6,
          label: 'rekomendacji',
          detail: 'potwierdzonych opinii na LinkedIn i listów referencyjnych',
        },
        {
          id: 'articles',
          target: 3,
          label: 'artykuły techniczne',
          detail: 'publikacje o bezpieczeństwie VPS, narzędziach self-hosted i chatbotach AI',
        },
      ],
    },
  },
  en: {
    hero: {
      stageNumber: '01',
      stageSlug: 'checkout',
      terminalPrompt: '$',
      terminalCommand: 'npx playwright test --project=kacper',
      terminalStatus: 'PASS',
      name: 'Kacper Baryłowicz, B.Eng.',
      role: 'Junior QA Engineer @ CKSource (CKEditor)',
      positioning: 'QA Automation / SDET · DevOps & Cloud · AI Engineering',
      valueStatement:
        'I write automated tests, build CI/CD pipelines, and ship practical AI workflows. My QA work builds on hands-on experience in backend development and DevOps.',
      location: 'Katowice, PL · Remote / Hybrid',
      portraitAlt: 'Portrait of Kacper Baryłowicz, B.Eng.',
      ctaProjects: 'View projects',
      ctaCvLabel: 'Download CV',
      ctaCvPl: 'CV (PL)',
      ctaCvEn: 'CV (EN)',
      ctaCvPlAria: 'Download Polish CV (PDF, opens in a new tab)',
      ctaCvEnAria: 'Download English CV (PDF, opens in a new tab)',
      ctaContact: 'Contact',
      quoteHeading: 'Engineering Perspectives',
      nextQuoteLabel: 'Next quote',
      quoteCounterPrefix: 'Quote',
    },
    about: {
      stageNumber: '02',
      stageSlug: 'install',
      title: 'About Me',
      subtitle: 'QA engineering at CKEditor, AI automations, and Linux infrastructure.',
      paragraphs: [
        'I work as a Junior QA Engineer at CKSource (CKEditor), focusing on release quality, automated and manual testing, and the reliability of cloud services and document converters.',
        'Previously, I built web applications, DevOps pipelines, and AI automations for clients in Poland and abroad (Devesol, autoMEE), and taught programming at Coding Giants. Having worked across development, infrastructure, and QA helps me look at software end to end, from architecture and code to deployment and monitoring.',
        'I hold a B.Eng. in Computer Science from the Silesian University of Technology and am currently pursuing a Master’s degree in Computer Science at the University of Silesia in Katowice. Outside of work, I run a Linux homelab, tinker with smart home systems, 3D printing, small indie games, and custom AI agent workflows.',
      ],
      passionsHeading: 'Beyond work',
      passions: [
        { id: 'homelab', label: 'Homelab & Linux Servers' },
        { id: 'smarthome', label: 'Smart Home' },
        { id: '3dprint', label: '3D Printing' },
        { id: 'gamedev', label: 'Game Dev' },
        { id: 'ai-workflows', label: 'AI Workflows' },
      ],
      video: {
        youtubeId: 'zaVYda3tvXg',
        heading: 'Video Introduction',
        title: 'Meet me in 2 minutes (EN)',
        durationBadge: 'YouTube · EN',
        playLabel: 'Play introduction video (YouTube privacy-enhanced mode)',
        privacyNote:
          'Loads YouTube in privacy-enhanced mode (youtube-nocookie.com) only after you click play. Zero third-party cookies on page load.',
        iframeTitle: 'Video Introduction: Kacper Baryłowicz, B.Eng. (EN)',
      },
      metricsHeading: 'By the numbers',
      metrics: [
        {
          id: 'years',
          target: 5,
          suffix: '+',
          label: 'years coding',
          detail: 'building software, tooling, and test suites',
        },
        {
          id: 'projects',
          target: 15,
          suffix: '+',
          label: 'shipped projects',
          detail: 'commercial, open-source, and academic systems',
        },
        {
          id: 'recommendations',
          target: 6,
          label: 'LinkedIn endorsements',
          detail: 'verified recommendations and reference letters',
        },
        {
          id: 'articles',
          target: 3,
          label: 'published articles',
          detail: 'guides on VPS security, self-hosted tool updates, and business AI chatbots',
        },
      ],
    },
  },
};

export function getProfileData(locale: Locale): ProfileContent {
  return PROFILE_DATA[locale];
}
