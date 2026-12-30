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

export interface HeroConsoleLine {
  key: string;
  value: string;
  isRole?: boolean;
  isReady?: boolean;
}

export interface ProfileContent {
  hero: {
    stageNumber: string;
    stageSlug: string;
    terminalPrompt: string;
    terminalCommand: string;
    terminalStatus: string;
    consoleWindowTitle: string;
    consoleLines: HeroConsoleLine[];
    scrollCue: string;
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
    quoteHeading: string;
    prevQuoteLabel: string;
    nextQuoteLabel: string;
    quoteCounterPrefix: string;
  };
  about: {
    stageNumber: string;
    stageSlug: string;
    title: string;
    subtitle: string;
    consoleWindowTitle: string;
    consoleStatus: string;
    consolePrompt: string;
    consoleCommand: string;
    paragraphs: string[];
    passionsHeading: string;
    passions: ProfilePassion[];
    video: {
      youtubeId: string;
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
      consoleWindowTitle: 'checkout — playwright',
      consoleLines: [
        { key: 'identity', value: 'inż. Kacper Baryłowicz' },
        { key: 'role', value: 'Junior QA Engineer @ CKSource', isRole: true },
        { key: 'status', value: 'ready', isReady: true },
      ],
      scrollCue: 'Przewiń · portret i cytaty',
      name: 'inż. Kacper Baryłowicz',
      role: 'Junior QA Engineer @ CKSource (CKEditor)',
      positioning: 'QA Automation / SDET · DevOps & Cloud · AI Engineering',
      valueStatement:
        'Testy automatyczne, potoki CI/CD i praktyczne narzędzia AI — od kodu po produkcję.',
      location: 'Katowice, PL · Zdalnie / Hybrydowo',
      portraitAlt: 'Portret inż. Kacpra Baryłowicza',
      ctaProjects: 'Zobacz projekty',
      ctaCvLabel: 'Pobierz CV',
      ctaCvPl: 'CV (PL)',
      ctaCvEn: 'CV (EN)',
      ctaCvPlAria: 'Pobierz CV w języku polskim (PDF, otwiera się w nowej karcie)',
      ctaCvEnAria: 'Pobierz CV w języku angielskim (PDF, otwiera się w nowej karcie)',
      quoteHeading: 'Inspiracje inżynierskie',
      prevQuoteLabel: 'Poprzedni cytat',
      nextQuoteLabel: 'Następny cytat',
      quoteCounterPrefix: 'Cytat',
    },
    about: {
      stageNumber: '02',
      stageSlug: 'install',
      title: 'O mnie',
      subtitle: 'Testowanie oprogramowania w CKEditor, automatyzacje AI i własna infrastruktura Linux.',
      consoleWindowTitle: 'about — kacper.md',
      consoleStatus: 'READY',
      consolePrompt: '$',
      consoleCommand: 'cat about.md --bio',
      paragraphs: [
        'Na co dzień pracuję jako Junior QA Engineer w CKSource (CKEditor). Zajmuję się jakością i niezawodnością wydań produktów CKEditor oraz testami automatycznymi, manualnymi i wydajnościowymi.',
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
        iframeTitle: 'Wideo-wizytówka: inż. Kacper Baryłowicz (PL)',
      },
      metricsHeading: 'Kluczowe liczby',
      metrics: [
        {
          id: 'years',
          target: 5,
          suffix: '+',
          label: 'lat programowania',
          detail: 'budowania aplikacji, narzędzi i automatyzacji',
        },
        {
          id: 'projects',
          target: 20,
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
          target: 4,
          label: 'artykuły techniczne',
          detail: 'publikacje o bezpieczeństwie VPS, narzędziach self-hosted, chatbotach AI i systemach fallback',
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
      consoleWindowTitle: 'checkout — playwright',
      consoleLines: [
        { key: 'identity', value: 'Kacper Baryłowicz, B.Eng.' },
        { key: 'role', value: 'Junior QA Engineer @ CKSource', isRole: true },
        { key: 'status', value: 'ready', isReady: true },
      ],
      scrollCue: 'Scroll · portrait & quotes',
      name: 'Kacper Baryłowicz, B.Eng.',
      role: 'Junior QA Engineer @ CKSource (CKEditor)',
      positioning: 'QA Automation / SDET · DevOps & Cloud · AI Engineering',
      valueStatement:
        'Automated tests, CI/CD pipelines, and practical AI tooling — from code to production.',
      location: 'Katowice, PL · Remote / Hybrid',
      portraitAlt: 'Portrait of Kacper Baryłowicz, B.Eng.',
      ctaProjects: 'View projects',
      ctaCvLabel: 'Download CV',
      ctaCvPl: 'CV (PL)',
      ctaCvEn: 'CV (EN)',
      ctaCvPlAria: 'Download Polish CV (PDF, opens in a new tab)',
      ctaCvEnAria: 'Download English CV (PDF, opens in a new tab)',
      quoteHeading: 'Engineering Perspectives',
      prevQuoteLabel: 'Previous quote',
      nextQuoteLabel: 'Next quote',
      quoteCounterPrefix: 'Quote',
    },
    about: {
      stageNumber: '02',
      stageSlug: 'install',
      title: 'About Me',
      subtitle: 'QA engineering at CKEditor, AI automations, and Linux infrastructure.',
      consoleWindowTitle: 'about — kacper.md',
      consoleStatus: 'READY',
      consolePrompt: '$',
      consoleCommand: 'cat about.md --bio',
      paragraphs: [
        'I work as a Junior QA Engineer at CKSource (CKEditor), focusing on release reliability for CKEditor products through automated, manual, and performance testing.',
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
        iframeTitle: 'Video Introduction: Kacper Baryłowicz, B.Eng. (EN)',
      },
      metricsHeading: 'By the numbers',
      metrics: [
        {
          id: 'years',
          target: 5,
          suffix: '+',
          label: 'years programming',
          detail: 'building software, tooling, and test suites',
        },
        {
          id: 'projects',
          target: 20,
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
          target: 4,
          label: 'published articles',
          detail: 'guides on VPS security, self-hosted tool updates, business AI chatbots, and AI fallback systems',
        },
      ],
    },
  },
};

export function getProfileData(locale: Locale): ProfileContent {
  return PROFILE_DATA[locale];
}
