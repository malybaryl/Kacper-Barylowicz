export interface CertificateItem {
  id: string;
  date: string;
  dateLabel: {
    pl: string;
    en: string;
  };
  issuer: {
    pl: string;
    en: string;
  };
  name: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  image?: string;
  imageAlt?: {
    pl: string;
    en: string;
  };
  verifyUrl?: string;
  badge?: {
    pl: string;
    en: string;
  };
  tags: string[];
}

export const CERTIFICATES: readonly CertificateItem[] = [
  {
    id: 'ccna-intro-networks',
    date: '2026-06',
    dateLabel: {
      pl: 'Czerwiec 2026',
      en: 'June 2026',
    },
    issuer: {
      pl: 'Cisco Networking Academy · Uniwersytet Śląski',
      en: 'Cisco Networking Academy · University of Silesia',
    },
    name: {
      pl: 'CCNA: Introduction to Networks',
      en: 'CCNA: Introduction to Networks',
    },
    description: {
      pl: 'Kurs sieci komputerowych realizowany w ramach Cisco Networking Academy na Uniwersytecie Śląskim. Obejmuje architekturę sieci, model OSI i TCP/IP, adresację IPv4/IPv6, konfigurację przełączników i routerów Cisco oraz podstawy bezpieczeństwa sieciowego.',
      en: 'Computer networking course completed through Cisco Networking Academy at the University of Silesia. Covers network architecture, OSI and TCP/IP models, IPv4/IPv6 subnetting, Cisco switch and router configuration, and network security fundamentals.',
    },
    badge: {
      pl: 'Nowy · 2026',
      en: 'New · 2026',
    },
    tags: ['Cisco', 'CCNA', 'Networking', 'TCP/IP', 'Routing'],
  },
  {
    id: 'udemy-python-unittest',
    date: '2024-12-26',
    dateLabel: {
      pl: 'Grudzień 2024',
      en: 'December 2024',
    },
    issuer: {
      pl: 'Udemy',
      en: 'Udemy',
    },
    name: {
      pl: 'Testy jednostkowe w języku Python — framework unittest',
      en: 'Unit Testing in Python — The unittest Framework',
    },
    description: {
      pl: 'Praktyczny kurs pisania i uruchamiania testów jednostkowych w Pythonie z frameworkiem unittest: przypadki testowe, asercje, test fixtures, testy parametryzowane, pomijanie warunkowe oraz mockowanie (Mock, MagicMock, @patch) utrwalone w trzech projektach praktycznych.',
      en: 'Hands-on training in writing and running Python unit tests with the unittest framework: test cases, assertion methods, test fixtures, parameterized tests, conditional skipping, and mocking (Mock, MagicMock, @patch) applied across three practical projects.',
    },
    image: '/img/certificates/udemy-TestyJednostkoweWJezykuPython-FrameworkUnittest.jpg',
    imageAlt: {
      pl: 'Certyfikat ukończenia kursu Udemy: Testy jednostkowe w języku Python — framework unittest',
      en: 'Udemy completion certificate: Unit Testing in Python — The unittest Framework',
    },
    verifyUrl:
      'https://www.udemy.com/certificate/UC-69e5f4ee-e2bb-4b46-b15c-22672c2219ef/',
    tags: ['Python', 'unittest', 'QA', 'Mocking', 'Testing'],
  },
  {
    id: 'udemy-pygame-dungeon-crawler',
    date: '2023-12-26',
    dateLabel: {
      pl: 'Grudzień 2023',
      en: 'December 2023',
    },
    issuer: {
      pl: 'Udemy',
      en: 'Udemy',
    },
    name: {
      pl: 'Kompletny samouczek Pygame — Tworzenie Dungeon Crawlera',
      en: 'Complete Pygame Tutorial — Create a Dungeon Crawler',
    },
    description: {
      pl: 'Budowa kompletnej gry 2D typu dungeon crawler w Pythonie z wykorzystaniem Pygame: pętla gry, animacje poklatkowe, programowanie obiektowe, tilemapy, detekcja kolizji oraz podstawowa sztuczna inteligencja przeciwników.',
      en: 'Building a complete 2D dungeon crawler in Python with Pygame: game loops, sprite animations, object-oriented architecture, tilemaps, collision detection, and enemy AI behaviors.',
    },
    image: '/img/certificates/udemy-CompletePygameTutorial-CreateADungeonCrawler.jpeg',
    imageAlt: {
      pl: 'Certyfikat ukończenia kursu Udemy: Kompletny samouczek Pygame — Tworzenie Dungeon Crawlera',
      en: 'Udemy completion certificate: Complete Pygame Tutorial — Create a Dungeon Crawler',
    },
    verifyUrl:
      'https://www.udemy.com/certificate/UC-cd9c9db1-d613-4f74-bb3c-7a698aae9367/',
    tags: ['Python', 'Pygame', 'OOP', 'Game Dev'],
  },
  {
    id: 'english-b1-plus-perfect',
    date: '2021-06-01',
    dateLabel: {
      pl: 'Czerwiec 2021',
      en: 'June 2021',
    },
    issuer: {
      pl: 'Perfect — Szkoła Języków Obcych, Chrzanów',
      en: 'Perfect Language School, Chrzanów',
    },
    name: {
      pl: 'Kurs języka angielskiego na poziomie Upper-Intermediate B1+',
      en: 'English Course at Upper-Intermediate Level B1+',
    },
    description: {
      pl: 'Wieloletni kurs języka angielskiego rozwijający czytanie, pisanie, słuchanie i mówienie. Program obejmował dwa wyjazdy językowe do Chester w Wielkiej Brytanii z lekcjami prowadzonymi przez native speakerów i pobytem u rodzin goszczących.',
      en: 'Comprehensive English language program covering reading, writing, listening, and speaking skills. Included two language immersion trips to Chester, UK with native-speaker classes and host family stays.',
    },
    tags: ['English', 'B1+', 'Chester UK', 'Communication'],
  },
] as const;
