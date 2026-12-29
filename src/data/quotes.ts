import type { Locale } from '../utils/paths';

export interface QuoteItem {
  id: string;
  text: string;
  author: string;
  role: string;
}

export const QUOTES_DATA: Record<Locale, QuoteItem[]> = {
  pl: [
    {
      id: 'dijkstra',
      text: 'Testowanie programu może wykazać obecność błędów, ale nigdy ich brak.',
      author: 'Edsger W. Dijkstra',
      role: 'Informatyk, laureat Nagrody Turinga',
    },
    {
      id: 'franklin',
      text: 'Inwestycja w wiedzę wypłaca najlepsze odsetki.',
      author: 'Benjamin Franklin',
      role: 'Wynalazca i myśliciel',
    },
    {
      id: 'hopper',
      text: 'Najbardziej niebezpieczne zdanie w języku to: „Zawsze tak robiliśmy”.',
      author: 'Grace Hopper',
      role: 'Pionierka informatyki i kompilatorów',
    },
    {
      id: 'fowler',
      text: 'Każdy głupiec potrafi napisać kod, który zrozumie komputer. Dobrzy programiści piszą kod, który zrozumieją ludzie.',
      author: 'Martin Fowler',
      role: 'Architekt oprogramowania i autor',
    },
    {
      id: 'jobs',
      text: 'Jedynym sposobem na wykonywanie świetnej pracy jest pokochanie tego, co robisz.',
      author: 'Steve Jobs',
      role: 'Współzałożyciel Apple',
    },
    {
      id: 'brown',
      text: 'Celuj w księżyc. Nawet jeśli nie trafisz, wylądujesz wśród gwiazd.',
      author: 'Les Brown',
      role: 'Mówca i autor',
    },
  ],
  en: [
    {
      id: 'dijkstra',
      text: 'Program testing can be used to show the presence of bugs, but never to show their absence.',
      author: 'Edsger W. Dijkstra',
      role: 'Computer Scientist, Turing Award Laureate',
    },
    {
      id: 'franklin',
      text: 'An investment in knowledge pays the best interest.',
      author: 'Benjamin Franklin',
      role: 'Polymath & Inventor',
    },
    {
      id: 'hopper',
      text: "The most dangerous phrase in the language is, 'We've always done it this way.'",
      author: 'Grace Hopper',
      role: 'Computer Science Pioneer',
    },
    {
      id: 'fowler',
      text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
      author: 'Martin Fowler',
      role: 'Software Architect & Author',
    },
    {
      id: 'jobs',
      text: 'The only way to do great work is to love what you do.',
      author: 'Steve Jobs',
      role: 'Co-founder of Apple',
    },
    {
      id: 'brown',
      text: "Shoot for the moon. Even if you miss, you'll land among the stars.",
      author: 'Les Brown',
      role: 'Author & Speaker',
    },
  ],
};

export function getQuotesData(locale: Locale): QuoteItem[] {
  return QUOTES_DATA[locale];
}
