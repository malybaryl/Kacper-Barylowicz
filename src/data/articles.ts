export interface ArticleItem {
  id: string;
  url: string;
  linkedinUrl?: string;
  publisher: string;
  cover: string;
  coverLight: string;
  publishedDate: string;
  coverAlt: {
    pl: string;
    en: string;
  };
  coverLightAlt?: {
    pl: string;
    en: string;
  };
  topic: {
    pl: string;
    en: string;
  };
  title: {
    pl: string;
    en: string;
  };
  summary: {
    pl: string;
    en: string;
  };
  tags: string[];
  languageNote: {
    pl: string;
    en: string;
  };
}

export const ARTICLES: readonly ArticleItem[] = [
  {
    id: 'vps-ddos-port-scanning',
    url: 'https://devesol.pl/atak-ddos-i-skanowanie-portow-jak-realnie-zabezpieczyc-swoj-serwer-vps/',
    publisher: 'Devesol Blog',
    cover: '/img/articles/vps-security.webp',
    coverLight: '/img/articles/vps-security-light.webp',
    publishedDate: '2026-07-11',
    coverAlt: {
      pl: 'Minimalistyczna ilustracja wielowarstwowej zapory sieciowej blokującej ruch i chroniącej serwer VPS',
      en: 'Minimalist illustration of layered firewall shields deflecting traffic to protect a Linux VPS server',
    },
    topic: {
      pl: 'Bezpieczeństwo Linux & VPS',
      en: 'Linux & VPS Security',
    },
    title: {
      pl: 'Atak DDoS i skanowanie portów — jak realnie zabezpieczyć swój serwer VPS?',
      en: 'DDoS Attacks & Port Scanning — How to Practically Harden Your VPS Server',
    },
    summary: {
      pl: 'Praktyczny przewodnik po zabezpieczaniu serwerów Linux przed automatycznym skanowaniem portów i atakami brute-force: utwardzanie SSH, zapora ogniowa, Fail2ban oraz monitorowanie ruchu sieciowego.',
      en: 'A practical guide to hardening Linux VPS servers against automated port scanning and brute-force attacks: SSH hardening, firewall baselines, Fail2ban rules, and traffic monitoring.',
    },
    tags: ['Linux', 'VPS', 'SSH', 'Fail2ban', 'Security'],
    languageNote: {
      pl: 'Artykuł w języku polskim',
      en: 'Published in Polish',
    },
  },
  {
    id: 'self-hosted-updates',
    url: 'https://devesol.pl/dlaczego-regularne-aktualizacje-narzedzi-self-hosted-to-nie-opcja-a-koniecznosc/',
    linkedinUrl: 'https://lnkd.in/p/duBdzUqz',
    publisher: 'Devesol Blog',
    cover: '/img/articles/self-hosted-updates.webp',
    coverLight: '/img/articles/self-hosted-updates-light.webp',
    publishedDate: '2026-06-06',
    coverAlt: {
      pl: 'Ilustracja modułowych kontenerów serwerowych symbolizujących utrzymanie i aktualizacje narzędzi self-hosted',
      en: 'Illustration of stacked modular server nodes representing self-hosted stack maintenance and updates',
    },
    topic: {
      pl: 'DevOps & Self-Hosted',
      en: 'DevOps & Self-Hosted',
    },
    title: {
      pl: 'Dlaczego regularne aktualizacje narzędzi self-hosted to nie opcja, a konieczność?',
      en: 'Why Regular Updates of Self-Hosted Tools Are Mandatory, Not Optional',
    },
    summary: {
      pl: 'O utrzymaniu produkcyjnych usług self-hosted: ryzyko niezałatanych podatności CVE, bezpieczne strategie aktualizacji kontenerów Docker, kopie zapasowe przed wdrożeniem i minimalizacja przestojów.',
      en: 'On maintaining production self-hosted stacks: unpatched CVE risks, safe Docker upgrade strategies, pre-update encrypted backups, and minimizing operational downtime.',
    },
    tags: ['Self-Hosted', 'Docker', 'Patching', 'Backups', 'DevOps'],
    languageNote: {
      pl: 'Artykuł w języku polskim',
      en: 'Published in Polish',
    },
  },
  {
    id: 'business-ai-chatbot',
    url: 'https://devesol.pl/chatbot-dla-firmy-co-to-jest-jak-dziala-i-co-siedzi-w-jego-srodku/',
    publisher: 'Devesol Blog',
    cover: '/img/articles/business-ai-chatbot.webp',
    coverLight: '/img/articles/business-ai-chatbot-light.webp',
    publishedDate: '2026-05-10',
    coverAlt: {
      pl: 'Ilustracja szmaragdowego rdzenia modelu AI połączonego ze szklaną wstęgą przepływu danych i wiedzy RAG',
      en: 'Illustration of an emerald AI core surrounded by a glass data ribbon representing RAG and workflow orchestration',
    },
    coverLightAlt: {
      pl: 'Ilustracja niebieskiego rdzenia modelu AI otoczonego szklaną wstęgą przepływu danych i wiedzy RAG',
      en: 'Illustration of a blue AI core surrounded by a glass data ribbon representing RAG and workflow orchestration',
    },
    topic: {
      pl: 'AI & Automatyzacja',
      en: 'AI & Automation',
    },
    title: {
      pl: 'Chatbot dla firmy — co to jest, jak działa i co siedzi w jego środku?',
      en: 'Business AI Chatbots — What They Are, How They Work, and What Runs Under the Hood',
    },
    summary: {
      pl: 'Jak działają firmowe chatboty i agenty AI od środka: wyszukiwanie w bazie wiedzy (RAG), przepływy pracy, integracje z CRM oraz praktyczne ograniczenia modeli LLM.',
      en: 'How business AI chatbots work under the hood: knowledge-base retrieval (RAG), workflow orchestration, CRM integrations, and practical limits of LLMs.',
    },
    tags: ['AI Agents', 'LLM', 'RAG', 'Automation', 'Architecture'],
    languageNote: {
      pl: 'Artykuł w języku polskim',
      en: 'Published in Polish',
    },
  },
  {
    id: 'ai-fallback-systems',
    url: 'https://devesol.pl/nigdy-nie-ufaj-jednemu-modelowi-ai-dlaczego-systemy-fallback-to-nowe-must-have-w-automatyzacjach/',
    linkedinUrl: 'https://lnkd.in/p/dzKtW9q7',
    publisher: 'Devesol Blog',
    cover: '/img/articles/ai-fallback-systems.webp',
    coverLight: '/img/articles/ai-fallback-systems-light.webp',
    publishedDate: '2026-05-02',
    coverAlt: {
      pl: 'Minimalistyczna ilustracja pryzmatu przekierowującego szmaragdową wiązkę z przeciążonego modelu AI na zapasowe węzły w architekturze fallback',
      en: 'Minimalist illustration of a glass prism rerouting an emerald beam from a dimmed primary AI node to backup cores in a fallback architecture',
    },
    coverLightAlt: {
      pl: 'Minimalistyczna ilustracja szklanego pryzmatu przekierowującego niebieską wiązkę z wygaszonego głównego węzła AI na zapasowe węzły w architekturze fallback',
      en: 'Minimalist illustration of a glass prism rerouting a blue beam from a dimmed primary AI node to backup cores in a fallback architecture',
    },
    topic: {
      pl: 'AI & Niezawodność',
      en: 'AI & Reliability',
    },
    title: {
      pl: 'Nigdy nie ufaj jednemu modelowi AI. Dlaczego systemy fallback to nowe „must-have” w automatyzacjach?',
      en: 'Never Trust a Single AI Model. Why Fallback Systems Are the New Must-Have in Automations',
    },
    summary: {
      pl: 'O projektowaniu odpornych automatyzacji AI bez pojedynczego punktu awarii: kaskadowe przełączanie dostawców (Gemini → OpenAI → Anthropic), wzorzec Circuit Breaker / Fallback oraz dlaczego własna logika awaryjna daje większą niezależność niż pojedynczy agregator API.',
      en: 'Designing resilient production AI automations without a single point of failure: cascading multi-provider failover (Gemini → OpenAI → Anthropic), the Circuit Breaker / Fallback pattern, and why owning failover logic beats relying on a single API aggregator.',
    },
    tags: ['AI Agents', 'Fallback', 'LLM', 'Circuit Breaker', 'Automation'],
    languageNote: {
      pl: 'Artykuł w języku polskim',
      en: 'Published in Polish',
    },
  },
] as const;
