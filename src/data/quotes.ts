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
    {
      id: 'torvalds',
      text: 'Słowa są tanie. Pokaż mi kod.',
      author: 'Linus Torvalds',
      role: 'Twórca Linuksa i Gita',
    },
    {
      id: 'kernighan',
      text: 'Debugowanie jest dwa razy trudniejsze niż napisanie kodu. Jeśli więc napiszesz kod tak sprytnie, jak tylko potrafisz, to z definicji nie jesteś wystarczająco mądry, żeby go debugować.',
      author: 'Brian Kernighan',
      role: 'Informatyk, współautor książki „Język ANSI C”',
    },
    {
      id: 'hoare',
      text: 'Istnieją dwa sposoby projektowania oprogramowania: albo uczynić projekt tak prostym, że ewidentnie nie ma w nim braków, albo tak skomplikowanym, że nie ma w nim ewidentnych braków.',
      author: 'C. A. R. Hoare',
      role: 'Informatyk, laureat Nagrody Turinga',
    },
    {
      id: 'vogels',
      text: 'Wszystko ulega awarii, przez cały czas.',
      author: 'Werner Vogels',
      role: 'CTO Amazona',
    },
    {
      id: 'beck',
      text: 'Spraw, by działało, potem zrób to dobrze, a na końcu szybko.',
      author: 'Kent Beck',
      role: 'Twórca Extreme Programming i pionier TDD',
    },
    {
      id: 'deming',
      text: 'Jakość jest odpowiedzialnością każdego.',
      author: 'W. Edwards Deming',
      role: 'Statystyk i pionier zarządzania jakością',
    },
    {
      id: 'weinberg',
      text: 'Jakość to wartość dla konkretnej osoby.',
      author: 'Gerald M. Weinberg',
      role: 'Informatyk i autor książek o jakości oprogramowania',
    },
    {
      id: 'feynman',
      text: 'Pierwsza zasada brzmi: nie wolno ci oszukiwać samego siebie — a siebie najłatwiej oszukać.',
      author: 'Richard Feynman',
      role: 'Fizyk, laureat Nagrody Nobla',
    },
    {
      id: 'stroustrup',
      text: 'Istnieją tylko dwa rodzaje języków programowania: te, na które ludzie narzekają, i te, których nikt nie używa.',
      author: 'Bjarne Stroustrup',
      role: 'Twórca języka C++',
    },
    {
      id: 'carmack',
      text: 'Czasami elegancka implementacja to po prostu funkcja. Nie metoda. Nie klasa. Nie framework. Po prostu funkcja.',
      author: 'John Carmack',
      role: 'Inżynier oprogramowania, współzałożyciel id Software',
    },
    {
      id: 'knuth',
      text: 'Przedwczesna optymalizacja jest źródłem wszelkiego zła.',
      author: 'Donald Knuth',
      role: 'Informatyk, autor „Sztuki programowania”',
    },
    {
      id: 'brooks',
      text: 'To, co jeden programista zrobi w miesiąc, dwóch programistów zrobi w dwa miesiące.',
      author: 'Fred Brooks',
      role: 'Inżynier oprogramowania, autor „Mitycznego osobomiesiąca”',
    },
    {
      id: 'kay',
      text: 'Najlepszym sposobem na przewidzenie przyszłości jest jej stworzenie.',
      author: 'Alan Kay',
      role: 'Informatyk, laureat Nagrody Turinga',
    },
    {
      id: 'turing',
      text: 'Widzimy tylko na niewielką odległość w przód, ale widzimy tam mnóstwo rzeczy, które trzeba zrobić.',
      author: 'Alan Turing',
      role: 'Matematyk i pionier informatyki',
    },
    {
      id: 'abelson',
      text: 'Programy muszą być pisane po to, by mogli je czytać ludzie, a tylko przy okazji po to, by mogły je wykonywać maszyny.',
      author: 'Harold Abelson',
      role: 'Informatyk, współautor „SICP”',
    },
    {
      id: 'lovelace',
      text: 'Maszyna Analityczna tka wzory algebraiczne dokładnie tak, jak krosno Jacquarda tka kwiaty i liście.',
      author: 'Ada Lovelace',
      role: 'Matematyczka i pierwsza programistka',
    },
    {
      id: 'thompson',
      text: 'W razie wątpliwości użyj metody brute force.',
      author: 'Ken Thompson',
      role: 'Współtwórca Uniksa i Go, laureat Nagrody Turinga',
    },
    {
      id: 'pasteur',
      text: 'Przypadek sprzyja umysłom przygotowanym.',
      author: 'Louis Pasteur',
      role: 'Chemik i mikrobiolog',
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
    {
      id: 'torvalds',
      text: 'Talk is cheap. Show me the code.',
      author: 'Linus Torvalds',
      role: 'Creator of Linux & Git',
    },
    {
      id: 'kernighan',
      text: 'Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.',
      author: 'Brian Kernighan',
      role: 'Computer Scientist, Co-author of The C Programming Language',
    },
    {
      id: 'hoare',
      text: 'There are two ways of constructing a software design: one way is to make it so simple that there are obviously no deficiencies, and the other way is to make it so complicated that there are no obvious deficiencies.',
      author: 'C. A. R. Hoare',
      role: 'Computer Scientist, Turing Award Laureate',
    },
    {
      id: 'vogels',
      text: 'Everything fails, all the time.',
      author: 'Werner Vogels',
      role: 'CTO of Amazon',
    },
    {
      id: 'beck',
      text: 'Make it work, make it right, make it fast.',
      author: 'Kent Beck',
      role: 'Creator of Extreme Programming & TDD Pioneer',
    },
    {
      id: 'deming',
      text: "Quality is everyone's responsibility.",
      author: 'W. Edwards Deming',
      role: 'Statistician & Quality Management Pioneer',
    },
    {
      id: 'weinberg',
      text: 'Quality is value to some person.',
      author: 'Gerald M. Weinberg',
      role: 'Computer Scientist & Software Quality Author',
    },
    {
      id: 'feynman',
      text: 'The first principle is that you must not fool yourself — and you are the easiest person to fool.',
      author: 'Richard Feynman',
      role: 'Physicist, Nobel Prize Laureate',
    },
    {
      id: 'stroustrup',
      text: 'There are only two kinds of languages: the ones people complain about and the ones nobody uses.',
      author: 'Bjarne Stroustrup',
      role: 'Creator of C++',
    },
    {
      id: 'carmack',
      text: 'Sometimes, the elegant implementation is just a function. Not a method. Not a class. Not a framework. Just a function.',
      author: 'John Carmack',
      role: 'Software Engineer & Co-founder of id Software',
    },
    {
      id: 'knuth',
      text: 'Premature optimization is the root of all evil.',
      author: 'Donald Knuth',
      role: 'Computer Scientist, Author of TAOCP',
    },
    {
      id: 'brooks',
      text: 'What one programmer can do in one month, two programmers can do in two months.',
      author: 'Fred Brooks',
      role: 'Software Engineer, Author of The Mythical Man-Month',
    },
    {
      id: 'kay',
      text: 'The best way to predict the future is to invent it.',
      author: 'Alan Kay',
      role: 'Computer Scientist, Turing Award Laureate',
    },
    {
      id: 'turing',
      text: 'We can only see a short distance ahead, but we can see plenty there that needs to be done.',
      author: 'Alan Turing',
      role: 'Mathematician & Pioneer of Computer Science',
    },
    {
      id: 'abelson',
      text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
      author: 'Harold Abelson',
      role: 'Computer Scientist, Co-author of SICP',
    },
    {
      id: 'lovelace',
      text: 'The Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.',
      author: 'Ada Lovelace',
      role: 'Mathematician & First Computer Programmer',
    },
    {
      id: 'thompson',
      text: 'When in doubt, use brute force.',
      author: 'Ken Thompson',
      role: 'Co-creator of Unix & Go, Turing Award Laureate',
    },
    {
      id: 'pasteur',
      text: 'Chance favors the prepared mind.',
      author: 'Louis Pasteur',
      role: 'Chemist & Microbiologist',
    },
  ],
};

export function getQuotesData(locale: Locale): QuoteItem[] {
  return QUOTES_DATA[locale];
}
