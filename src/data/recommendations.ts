import type { Locale } from '../utils/paths';

export interface RecommendationItem {
  id: string;
  firstName: string;
  role: Record<Locale, string>;
  relation: Record<Locale, string>;
  isoDate: string;
  displayDate: Record<Locale, string>;
  quote: Record<Locale, string>;
}

export interface RecommendationsCopy {
  stageBadge: string;
  heading: string;
  subtitle: string;
  translationNote?: string;
  verifiedLabel: string;
  avatarPlayLabel: (firstName: string) => string;
  carouselAriaLabel: string;
  prevLabel: string;
  nextLabel: string;
  pageDotLabel: (page: number, total: number) => string;
  showAllLabel: string;
  showCarouselLabel: string;
  linkedinCta: string;
  linkedinHref: string;
  countSummary: string;
  pinScrollHint: string;
  pinProgressAriaLabel: string;
}

export const LINKEDIN_RECOMMENDATIONS_URL =
  'https://www.linkedin.com/in/kacperbarylowicz/details/recommendations/?detailScreenTabIndex=0';

export const RECOMMENDATIONS: readonly RecommendationItem[] = [
  {
    id: 'nicolas-ai-engineer',
    firstName: 'Nicolas',
    role: {
      pl: 'AI Engineer | LLM, RAG, Agentic AI, Python',
      en: 'AI Engineer | LLM, RAG, Agentic AI, Python',
    },
    relation: {
      pl: 'Ten sam zespół · projekty AI i MES',
      en: 'Same team · AI & MES projects',
    },
    isoDate: '2026-08-17',
    displayDate: {
      pl: '17 sierpnia 2026',
      en: 'August 17, 2026',
    },
    quote: {
      en: 'I worked with Kacper across several projects, including an MES system, and honestly he\'s one of those people you\'re just glad ended up on your side of the table. He knows backend inside out, and when it comes to setting up servers he\'s the guy you want. Everything he builds is solid. Not held together with tape, just done right. The thing I appreciated most, though, was that he wasn\'t afraid to disagree with me. He\'d stop and say "wait, have you thought about this?" and half the time he\'d caught something I\'d completely missed. That saved us more than once. I genuinely learned a ton from him, and not just the technical stuff. He\'s also just really easy to be around. Warm, friendly, quick to help, the kind of person who makes the work feel lighter even when things get messy. If I could work with him again tomorrow, I would, no questions asked.',
      pl: 'Współpracowałem z Kacprem przy kilku projektach, w tym przy systemie MES, i szczerze mówiąc to jedna z tych osób, co do których po prostu cieszysz się, że trafiły do Twojego zespołu. Zna backend na wylot, a jeśli chodzi o konfigurację serwerów, to dokładnie ten człowiek, którego chcesz mieć po swojej stronie. Wszystko, co buduje, jest solidne — nie klejone na szybko, tylko zrobione porządnie. Najbardziej jednak doceniałem to, że nie bał się ze mną nie zgadzać. Potrafił się zatrzymać i zapytać: „czekaj, a pomyślałeś o tym?” — i w połowie przypadków wyłapywał coś, co zupełnie mi umknęło. Uratowało nas to więcej niż raz. Naprawdę wiele się od niego nauczyłem, i to nie tylko w kwestiach technicznych. Po prostu świetnie się z nim przebywa — jest ciepły, życzliwy, szybki do pomocy i sprawia, że praca staje się lżejsza nawet wtedy, gdy robi się gorąco. Gdybym mógł z nim znowu pracować od jutra, nie wahałbym się ani chwili.',
    },
  },
  {
    id: 'milosz-intel',
    firstName: 'Miłosz',
    role: {
      pl: 'AI SWE Intern @ Intel',
      en: 'AI SWE Intern @ Intel',
    },
    relation: {
      pl: 'Ten sam zespół · autoMEE',
      en: 'Same team · autoMEE',
    },
    isoDate: '2026-06-01',
    displayDate: {
      pl: '1 czerwca 2026',
      en: 'June 1, 2026',
    },
    quote: {
      en: 'I had the absolute pleasure of working alongside Kacper during his time at Automee. He consistently delivered high-quality work and showed great dedication to his projects. What truly sets Kacper apart, however, is his incredible helpfulness. No matter how busy he was, he always found the time to support me and answer my questions. Combined with his deep technical knowledge and sharp problem-solving skills, he is an outstanding team player. Any team would be incredibly lucky to have him on board.',
      pl: 'Miałem ogromną przyjemność pracować u boku Kacpra podczas jego pracy w autoMEE. Niezmiennie dostarczał rozwiązania wysokiej jakości i wykazywał duże zaangażowanie w swoje projekty. To jednak, co naprawdę wyróżnia Kacpra, to jego niesamowita gotowość do pomocy. Niezależnie od tego, jak bardzo był zajęty, zawsze znajdował czas, by mnie wesprzeć i odpowiedzieć na moje pytania. W połączeniu z głęboką wiedzą techniczną i świetną umiejętnością rozwiązywania problemów czyni go to wybitnym graczem zespołowym. Każdy zespół miałby ogromne szczęście, mając go na pokładzie.',
    },
  },
  {
    id: 'maksym-paradygmat',
    firstName: 'Maksym',
    role: {
      pl: 'AI & Odoo for Manufacturing & Distribution | Paradygmat.AI',
      en: 'AI & Odoo for Manufacturing & Distribution | Paradygmat.AI',
    },
    relation: {
      pl: 'Współpraca projektowa i spotkania z klientami',
      en: 'Worked together · client & sales calls',
    },
    isoDate: '2026-03-24',
    displayDate: {
      pl: '24 marca 2026',
      en: 'March 24, 2026',
    },
    quote: {
      en: 'Kacper is a top-tier AI Automation Developer and a massive asset to any team. Working with him was an absolute pleasure. Not only is he exceptionally skilled technically, but his ability to communicate complex AI solutions to clients is unmatched. As a salesperson, having him on client calls always made my job easier because he knows exactly how to translate tech into real business value. A fantastic expert, a great communicator, and a true team player. Highly recommended!',
      pl: 'Kacper to najwyższej klasy AI Automation Developer i ogromne wzmocnienie dla każdego zespołu. Współpraca z nim była czystą przyjemnością. Jest nie tylko wyjątkowo utalentowany technicznie, ale też ma niezrównaną umiejętność klarownego tłumaczenia złożonych rozwiązań AI klientom. Z perspektywy sprzedaży jego obecność na rozmowach z klientami zawsze ułatwiała mi pracę, bo dokładnie wie, jak przełożyć technologię na realną wartość biznesową. Fantastyczny ekspert, świetny komunikator i prawdziwy gracz zespołowy. Gorąco polecam!',
    },
  },
  {
    id: 'aleksander-teammate',
    firstName: 'Aleksander',
    role: {
      pl: 'Członek zespołu',
      en: 'Teammate',
    },
    relation: {
      pl: 'Współpraca zespołowa i mentoring',
      en: 'Same team · mentorship',
    },
    isoDate: '2026-03-20',
    displayDate: {
      pl: '20 marca 2026',
      en: 'March 20, 2026',
    },
    quote: {
      en: 'Kacper is a highly skilled professional who brings a wealth of expertise to the table. Working alongside him has been an incredible learning experience, and I\'ve gained significant insights from his mentorship. He is a results-driven and ambitious individual who consistently crushes his goals. I can honestly say that my professional growth wouldn\'t be where it is today without the invaluable knowledge and guidance he shared with me.',
      pl: 'Kacper to wysoce wykwalifikowany specjalista, który wnosi do zespołu ogromną wiedzę. Praca u jego boku była niesamowitym doświadczeniem edukacyjnym, a dzięki jego mentoringowi zdobyłem bardzo cenne spostrzeżenia. Jest osobą nastawioną na wyniki i ambitną, która konsekwentnie realizuje swoje cele. Mogę szczerze powiedzieć, że mój rozwój zawodowy nie byłby dziś w tym miejscu bez bezcennej wiedzy i wsparcia, jakimi się ze mną dzielił.',
    },
  },
  {
    id: 'maksym-icea',
    firstName: 'Maksym',
    role: {
      pl: 'Marketplace Manager @ ICEA',
      en: 'Marketplace Manager @ ICEA',
    },
    relation: {
      pl: 'Bezpośredni przełożony · Project Manager',
      en: 'Direct manager · Project Manager',
    },
    isoDate: '2026-03-19',
    displayDate: {
      pl: '19 marca 2026',
      en: 'March 19, 2026',
    },
    quote: {
      en: 'I had the absolute pleasure of managing Kacper and working together on several demanding projects. As a Project Manager, I could always count on him to deliver high-quality results on time. Kacper has a rare ability to take ownership of his tasks, requiring minimal supervision. He executes seamlessly, communicates progress clearly, and tackles technical challenges head-on. He is incredibly reliable, proactive, and truly makes a PM\'s job easier. Any team or company would be lucky to have him.',
      pl: 'Miałem ogromną przyjemność zarządzać pracą Kacpra i realizować z nim kilka wymagających projektów. Jako Project Manager zawsze mogłem na niego liczyć, jeśli chodzi o terminowe dostarczanie efektów wysokiej jakości. Kacper ma rzadką umiejętność brania pełnej odpowiedzialności za swoje zadania przy minimalnym nadzorze. Realizuje je sprawnie, jasno komunikuje postępy i bez wahania mierzy się z wyzwaniami technicznymi. Jest niezwykle niezawodny, proaktywny i naprawdę ułatwia pracę PM-a. Każdy zespół lub firma miałaby z niego ogromny pożytek.',
    },
  },
  {
    id: 'aleksandra-sut',
    firstName: 'Aleksandra',
    role: {
      pl: 'MSc Management of Technology @ TU Delft | Client Development @ Boldare',
      en: 'MSc Management of Technology @ TU Delft | Client Development @ Boldare',
    },
    relation: {
      pl: 'Wspólne studia · Politechnika Śląska',
      en: 'Studied together · Silesian University of Technology',
    },
    isoDate: '2026-03-19',
    displayDate: {
      pl: '19 marca 2026',
      en: 'March 19, 2026',
    },
    quote: {
      en: 'I had the opportunity to study with Kacper at the Silesian University of Technology, where we worked together on several projects and assignments. He is a reliable and dedicated person who consistently delivered high-quality work and approached challenges with a calm, analytical mindset. What also stands out is his strong technical background, he has a very solid understanding of computer science concepts, which he applies naturally in practice. What I particularly value is that he not only focuses on his own tasks but also contributes positively to the team, making collaboration smooth and effective.',
      pl: 'Miałam okazję studiować z Kacprem na Politechnice Śląskiej, gdzie wspólnie realizowaliśmy kilka projektów i zadań. To osoba niezawodna i zaangażowana, która zawsze dostarczała pracę na wysokim poziomie i podchodziła do wyzwań ze spokojnym, analitycznym nastawieniem. Wyróżnia go również silne zaplecze techniczne — bardzo dobrze rozumie zagadnienia informatyczne i naturalnie stosuje je w praktyce. Szczególnie cenię to, że nie skupia się wyłącznie na własnych zadaniach, lecz także pozytywnie wpływa na cały zespół, dzięki czemu współpraca przebiega płynnie i skutecznie.',
    },
  },
] as const;

const COPY: Record<Locale, RecommendationsCopy> = {
  pl: {
    stageBadge: '07 / review',
    heading: 'Rekomendacje',
    subtitle:
      'Opinie współpracowników, managerów i osób ze studiów opublikowane na LinkedIn. Dla zachowania prywatności autorów pokazuję wyłącznie ich imiona.',
    translationNote:
      'Polskie wersje to wierne tłumaczenia oryginalnych rekomendacji opublikowanych po angielsku na LinkedIn.',
    verifiedLabel: 'zweryfikowana',
    avatarPlayLabel: (firstName) => `Odtwórz animację awatara (${firstName})`,
    carouselAriaLabel: 'Karuzela rekomendacji',
    prevLabel: 'Poprzednie rekomendacje',
    nextLabel: 'Następne rekomendacje',
    pageDotLabel: (page, total) => `Przejdź do strony ${page} z ${total}`,
    showAllLabel: 'Pokaż wszystkie (6)',
    showCarouselLabel: 'Pokaż jako karuzelę',
    linkedinCta: 'Zobacz wszystkie rekomendacje na LinkedIn',
    linkedinHref: LINKEDIN_RECOMMENDATIONS_URL,
    countSummary: '6 zweryfikowanych rekomendacji · LinkedIn',
    pinScrollHint: 'Przewijaj w dół, aby przejść przez recenzje',
    pinProgressAriaLabel: 'Postęp przeglądania rekomendacji',
  },
  en: {
    stageBadge: '07 / review',
    heading: 'Recommendations',
    subtitle:
      'Endorsements from teammates, managers, and university peers on LinkedIn. Only first names are shown to respect each author’s privacy.',
    verifiedLabel: 'verified',
    avatarPlayLabel: (firstName) => `Play avatar animation (${firstName})`,
    carouselAriaLabel: 'Recommendations carousel',
    prevLabel: 'Previous recommendations',
    nextLabel: 'Next recommendations',
    pageDotLabel: (page, total) => `Go to page ${page} of ${total}`,
    showAllLabel: 'Show all (6)',
    showCarouselLabel: 'Show as carousel',
    linkedinCta: 'View all recommendations on LinkedIn',
    linkedinHref: LINKEDIN_RECOMMENDATIONS_URL,
    countSummary: '6 verified recommendations · LinkedIn',
    pinScrollHint: 'Scroll down to browse recommendations',
    pinProgressAriaLabel: 'Recommendations scroll progress',
  },
};

export function getRecommendationsCopy(locale: Locale): RecommendationsCopy {
  return COPY[locale];
}
