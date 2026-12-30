import type { Locale } from '../utils/paths';

export type SkillLevel = 'core' | 'working';

export interface SkillItem {
  name: string;
  level: SkillLevel;
}

export interface SkillCategory {
  id: 'qa' | 'devops' | 'ai' | 'dev';
  title: string;
  description: string;
  items: SkillItem[];
}

export interface SkillsContent {
  stageNumber: string;
  stageSlug: string;
  title: string;
  subtitle: string;
  marqueeLabel: string;
  legend: {
    heading: string;
    coreLabel: string;
    coreShort: string;
    coreDesc: string;
    workingLabel: string;
    workingShort: string;
    workingDesc: string;
  };
  categories: SkillCategory[];
}

export const MARQUEE_TOOLS: readonly string[] = [
  'Playwright',
  'TypeScript',
  'JavaScript',
  'Python',
  'Jest',
  'Docker',
  'GitHub Actions',
  'CircleCI',
  'GitLab CI',
  'AWS',
  'Azure',
  'FastAPI',
  'Vue.js',
  'PostgreSQL',
  'n8n',
  'Linux',
  'Claude',
  'Codex',
] as const;

export const SKILLS_DATA: Record<Locale, SkillsContent> = {
  pl: {
    stageNumber: '03',
    stageSlug: 'lint',
    title: 'Umiejętności i stack technologiczny',
    subtitle:
      'Podział na narzędzia, z których korzystam codziennie (Core), oraz technologie sprawdzone w konkretnych projektach (Working).',
    marqueeLabel: 'Kluczowe narzędzia i technologie',
    legend: {
      heading: 'Legenda poziomu',
      coreLabel: 'Core / Codziennie',
      coreShort: 'Core',
      coreDesc: 'Narzędzia używane w codziennej pracy produkcyjnej.',
      workingLabel: 'Working Knowledge',
      workingShort: 'Working',
      workingDesc: 'Praktyczne doświadczenie w projektach komercyjnych, CI lub uczelnianych.',
    },
    categories: [
      {
        id: 'qa',
        title: 'QA & Automatyzacja Testów',
        description:
          'Testy automatyczne, manualne, wydajnościowe i API, potoki CI/CD oraz niezawodność wydań.',
        items: [
          { name: 'Playwright', level: 'core' },
          { name: 'TypeScript', level: 'core' },
          { name: 'JavaScript', level: 'core' },
          { name: 'Testy automatyczne i manualne', level: 'core' },
          { name: 'Testy wydajnościowe', level: 'core' },
          { name: 'Testowanie API / Postman', level: 'core' },
          { name: 'Cloud Services', level: 'core' },
          { name: 'CI/CD', level: 'core' },
          { name: 'GitHub Actions', level: 'core' },
          { name: 'CircleCI', level: 'working' },
          { name: 'GitLab CI', level: 'working' },
          { name: 'Jest', level: 'working' },
          { name: 'Python unittest', level: 'working' },
        ],
      },
      {
        id: 'devops',
        title: 'DevOps, CI/CD & Cloud',
        description: 'Konteneryzacja, automatyczne wdrożenia, administracja Linux i obserwowanie systemów.',
        items: [
          { name: 'GitHub Actions', level: 'core' },
          { name: 'Docker', level: 'core' },
          { name: 'Linux Ubuntu / Debian', level: 'core' },
          { name: 'Git', level: 'core' },
          { name: 'Nginx & SSH', level: 'core' },
          { name: 'Python', level: 'core' },
          { name: 'CircleCI', level: 'working' },
          { name: 'GitLab CI', level: 'working' },
          { name: 'AWS', level: 'working' },
          { name: 'Azure', level: 'working' },
          { name: 'Beszel & Backups', level: 'working' },
          { name: 'Proxmox / KVM / LXC', level: 'working' },
        ],
      },
      {
        id: 'ai',
        title: 'AI & Automatyzacje',
        description: 'Praktyczne integracje LLM, orkiestracja procesów biznesowych i narzędzia wspomagające inżynierię.',
        items: [
          { name: 'LLMs & Prompt Engineering', level: 'core' },
          { name: 'n8n', level: 'core' },
          { name: 'Claude & Codex', level: 'core' },
          { name: 'Workflow napędzane AI', level: 'core' },
          { name: 'Voiceflow & Typebot', level: 'core' },
          { name: 'Zapier / GoHighLevel', level: 'core' },
          { name: 'RPA & Web Scraping', level: 'core' },
          { name: 'RAG & bazy wektorowe', level: 'working' },
        ],
      },
      {
        id: 'dev',
        title: 'Software Dev & Web',
        description: 'Backend, API, bazy danych i interfejsy webowe.',
        items: [
          { name: 'Python', level: 'core' },
          { name: 'FastAPI & Flask', level: 'core' },
          { name: 'RESTful APIs', level: 'core' },
          { name: 'SQL / PostgreSQL / MySQL', level: 'core' },
          { name: 'Vue.js', level: 'working' },
          { name: 'Bash', level: 'working' },
          { name: 'C++ / C#', level: 'working' },
          { name: 'Java / Spring Boot', level: 'working' },
          { name: 'Assembly x64', level: 'working' },
        ],
      },
    ],
  },
  en: {
    stageNumber: '03',
    stageSlug: 'lint',
    title: 'Skills & Tech Stack',
    subtitle:
      'Tools I use every day (Core) separated from technologies I have applied in commercial or university projects (Working).',
    marqueeLabel: 'Key tools and technologies',
    legend: {
      heading: 'Proficiency legend',
      coreLabel: 'Core / Daily',
      coreShort: 'Core',
      coreDesc: 'Tools used daily in production work.',
      workingLabel: 'Working Knowledge',
      workingShort: 'Working',
      workingDesc: 'Practical experience in commercial, CI/CD, or university projects.',
    },
    categories: [
      {
        id: 'qa',
        title: 'QA & Test Automation',
        description:
          'Automated, manual, performance, and API testing, CI/CD pipelines, and release reliability.',
        items: [
          { name: 'Playwright', level: 'core' },
          { name: 'TypeScript', level: 'core' },
          { name: 'JavaScript', level: 'core' },
          { name: 'Automated & Manual Testing', level: 'core' },
          { name: 'Performance Testing', level: 'core' },
          { name: 'API Testing / Postman', level: 'core' },
          { name: 'Cloud Services', level: 'core' },
          { name: 'CI/CD', level: 'core' },
          { name: 'GitHub Actions', level: 'core' },
          { name: 'CircleCI', level: 'working' },
          { name: 'GitLab CI', level: 'working' },
          { name: 'Jest', level: 'working' },
          { name: 'Python unittest', level: 'working' },
        ],
      },
      {
        id: 'devops',
        title: 'DevOps, CI/CD & Cloud',
        description: 'Containerization, automated pipelines, Linux server administration, and observability.',
        items: [
          { name: 'GitHub Actions', level: 'core' },
          { name: 'Docker', level: 'core' },
          { name: 'Linux Ubuntu / Debian', level: 'core' },
          { name: 'Git', level: 'core' },
          { name: 'Nginx & SSH', level: 'core' },
          { name: 'Python', level: 'core' },
          { name: 'CircleCI', level: 'working' },
          { name: 'GitLab CI', level: 'working' },
          { name: 'AWS', level: 'working' },
          { name: 'Azure', level: 'working' },
          { name: 'Beszel & Backups', level: 'working' },
          { name: 'Proxmox / KVM / LXC', level: 'working' },
        ],
      },
      {
        id: 'ai',
        title: 'AI & Automations',
        description: 'Practical LLM integrations, workflow orchestration, and AI-assisted software engineering.',
        items: [
          { name: 'LLMs & Prompt Engineering', level: 'core' },
          { name: 'n8n', level: 'core' },
          { name: 'Claude & Codex', level: 'core' },
          { name: 'AI-driven Workflows', level: 'core' },
          { name: 'Voiceflow & Typebot', level: 'core' },
          { name: 'Zapier / GoHighLevel', level: 'core' },
          { name: 'RPA & Web Scraping', level: 'core' },
          { name: 'RAG & Vector DBs', level: 'working' },
        ],
      },
      {
        id: 'dev',
        title: 'Software Dev & Web',
        description: 'Backend APIs, relational databases, scripting, and web interfaces.',
        items: [
          { name: 'Python', level: 'core' },
          { name: 'FastAPI & Flask', level: 'core' },
          { name: 'RESTful APIs', level: 'core' },
          { name: 'SQL / PostgreSQL / MySQL', level: 'core' },
          { name: 'Vue.js', level: 'working' },
          { name: 'Bash', level: 'working' },
          { name: 'C++ / C#', level: 'working' },
          { name: 'Java / Spring Boot', level: 'working' },
          { name: 'Assembly x64', level: 'working' },
        ],
      },
    ],
  },
};

export function getSkillsData(locale: Locale): SkillsContent {
  return SKILLS_DATA[locale];
}
