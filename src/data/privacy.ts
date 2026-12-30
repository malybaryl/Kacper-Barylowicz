import type { Locale } from '../utils/paths';

export interface CookieInventoryRow {
  name: string;
  category: string;
  purpose: string;
  duration: string;
  legalBasis: string;
}

export interface PrivacySectionItem {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  highlight?: {
    label: string;
    text: string;
  };
}

export interface PrivacyDocument {
  backHome: string;
  badge: string;
  title: string;
  subtitle: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  lastUpdatedIso: string;
  tocHeading: string;
  summaryTitle: string;
  summaryPoints: string[];
  sectionsBeforeCookies: PrivacySectionItem[];
  cookiesSection: {
    id: string;
    number: string;
    title: string;
    introParagraphs: string[];
    sessionStorageNote: string;
    tableCaption: string;
    headers: {
      name: string;
      category: string;
      purpose: string;
      duration: string;
      legalBasis: string;
    };
    rows: CookieInventoryRow[];
    manageButtonLabel: string;
    manageHelperText: string;
  };
  sectionsAfterCookies: PrivacySectionItem[];
  authorityCard: {
    heading: string;
    name: string;
    address: string;
    websiteLabel: string;
    websiteUrl: string;
  };
}

const PRIVACY_DOCS: Record<Locale, PrivacyDocument> = {
  pl: {
    backHome: 'Wróć na stronę główną',
    badge: 'RODO / GDPR · Transparentność',
    title: 'Polityka prywatności i plików cookies',
    subtitle:
      'Szczegółowe zasady ochrony danych osobowych oraz wykorzystania plików cookies w serwisie portfolio inż. Kacpra Baryłowicza.',
    lastUpdatedLabel: 'Ostatnia aktualizacja:',
    lastUpdatedDate: '30 grudnia 2026 r.',
    lastUpdatedIso: '2026-12-30',
    tocHeading: 'Spis treści',
    summaryTitle: 'Najważniejsze informacje w skrócie',
    summaryPoints: [
      'Serwis jest statyczną stroną internetową hostowaną w usłudze GitHub Pages — bez kont użytkowników, formularzy backendowych i płatności.',
      'Nie stosujemy żadnych trackerów reklamowych, pikseli marketingowych ani zewnętrznej analityki śledzącej.',
      'Używamy własnych plików cookies do zapisania decyzji o zgodzie oraz opcjonalnych preferencji (motyw, język, animacje, dostępność, stan odtwarzania i głośność muzyki).',
      'W sekcji „O mnie” osadzono leniwie ładowany odtwarzacz YouTube w trybie rozszerzonej prywatności (youtube-nocookie.com, loading="lazy").',
    ],
    sectionsBeforeCookies: [
      {
        id: 'controller',
        number: '1.',
        title: 'Administrator danych osobowych',
        paragraphs: [
          'Administratorem danych osobowych przetwarzanych w związku z funkcjonowaniem niniejszego serwisu internetowego (portfolio) jest Kacper Baryłowicz, zamieszkały w Katowicach, Polska.',
          'W sprawach dotyczących ochrony danych osobowych oraz realizacji przysługujących Ci praw możesz skontaktować się bezpośrednio drogą elektroniczną pod adresem: kacper.barylowicz@outlook.com.',
        ],
      },
      {
        id: 'scope-hosting',
        number: '2.',
        title: 'Zakres przetwarzania danych i hosting (GitHub Pages)',
        paragraphs: [
          'Niniejsza strona jest w pełni statycznym serwisem internetowym opublikowanym i udostępnianym za pośrednictwem usługi GitHub Pages, świadczonej przez GitHub, Inc. (88 Colin P Kelly Jr St, San Francisco, CA 94107, USA).',
          'Podczas wyświetlania strony dostawca hostingu (GitHub, Inc.) może automatycznie rejestrować standardowe techniczne logi serwera (m.in. adres IP, datę i godzinę żądania, adres żądanego zasobu, kod odpowiedzi HTTP oraz nagłówek User-Agent przeglądarki) w celu zapewnienia bezpieczeństwa, stabilności i ochrony przed atakami DDoS. Podstawą przetwarzania tych danych technicznych jest prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).',
          'W zakresie ewentualnego przekazywania danych technicznych poza Europejski Obszar Gospodarczy (EOG) GitHub, Inc. stosuje mechanizmy zgodne z RODO, w tym ramy ochrony danych UE–USA (EU–US Data Privacy Framework, DPF) oraz Standardowe Klauzule Umowne (SCC) zatwierdzone przez Komisję Europejską.',
        ],
        bullets: [
          'Serwis nie posiada rejestracji ani kont użytkowników.',
          'Serwis nie zawiera backendowego formularza kontaktowego ani baz danych odwiedzających.',
          'Serwis nie przetwarza płatności ani nie prowadzi profilowania czy zautomatyzowanego podejmowania decyzji (art. 22 RODO).',
          'Serwis nie ładuje skryptów reklamowych, pikseli śledzących ani narzędzi analitycznych stron trzecich.',
        ],
      },
      {
        id: 'direct-email',
        number: '3.',
        title: 'Bezpośredni kontakt e-mail',
        paragraphs: [
          'Jeśli zdecydujesz się wysłać wiadomość e-mail na adres kacper.barylowicz@outlook.com (np. za pomocą linku mailto: lub własnego programu pocztowego), przekazujesz swoje dane osobowe (takie jak adres e-mail, imię i nazwisko oraz treść wiadomości) całkowicie dobrowolnie.',
          'Dane te przetwarzane są wyłącznie w celu udzielenia odpowiedzi na zapytanie, prowadzenia korespondencji zawodowej lub podjęcia działań przed ewentualnym zawarciem umowy — na podstawie art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes polegający na obsłudze korespondencji) lub art. 6 ust. 1 lit. b RODO.',
          'Korespondencja przechowywana jest wyłącznie przez okres niezbędny do zakończenia wymiany informacji lub realizacji ewentualnych obowiązków prawnych, po czym jest usuwana.',
        ],
      },
    ],
    cookiesSection: {
      id: 'cookies',
      number: '4.',
      title: 'Pliki cookies i lokalne preferencje przeglądarki',
      introParagraphs: [
        'Pliki cookies to niewielkie pliki tekstowe zapisywane w przeglądarce użytkownika. Niniejszy serwis korzysta z minimalnego zestawu własnych (first-party) plików cookies z atrybutem SameSite=Lax (oraz Secure dla połączeń HTTPS).',
        'Plik kb_consent jest niezbędny do zapamiętania Twojej decyzji o zgodzie. Opcjonalne pliki preferencji zapisujemy tylko po wybraniu „Zaakceptuj wszystkie”. Wybór „Tylko niezbędne” usuwa zapisane preferencje, w tym stan odtwarzania i głośność muzyki. Nadal możesz zmieniać ustawienia na bieżącej stronie.',
        'Plik audio jest udostępniany przez ten serwis i domyślnie uruchamia się po załadowaniu strony z głośnością 20% (lub przy pierwszej interakcji, jeśli przeglądarka blokuje autoodtwarzanie). Możesz go w dowolnym momencie wyciszyć lub zatrzymać przyciskiem w nagłówku. Za Twoją zgodą zapisujemy w cookies stan odtwarzania (kb_music_enabled) i wybraną głośność (kb_music_volume); gdy opcjonalne cookies nie są zaakceptowane, ręczne zatrzymanie w bieżącej karcie pamiętamy tylko lokalnie w sessionStorage (kb_music_paused).',
      ],
      sessionStorageNote:
        'Dodatkowo w pamięci sesyjnej karty (sessionStorage) przeglądarka może zapisać dwa lokalne znaczniki: kb_lang_checked (przy pierwszej wizycie na stronie głównej, aby zapobiec zapętleniu jednorazowego wykrycia języka przeglądarki) oraz kb_music_paused (zapamiętuje ręczne zatrzymanie muzyki w bieżącej karcie, gdy opcjonalne cookies są wyłączone). Wartości te nigdy nie są przesyłane na serwer i znikają automatycznie po zamknięciu karty.',
      tableCaption: 'Lista wszystkich plików cookies wykorzystywanych przez serwis',
      headers: {
        name: 'Nazwa pliku',
        category: 'Kategoria',
        purpose: 'Cel działania',
        duration: 'Okres przechowywania',
        legalBasis: 'Podstawa prawna',
      },
      rows: [
        {
          name: 'kb_consent',
          category: 'Niezbędne',
          purpose: 'Zapamiętuje Twój wybór zgody na pliki cookies („all” lub „essential”).',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. f RODO · art. 399 PKE (niezbędne do świadczenia usługi)',
        },
        {
          name: 'kb_theme',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje wybrany motyw wizualny (Ciemny lub Jasny).',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. a RODO (dobrowolna zgoda)',
        },
        {
          name: 'kb_lang',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje wybrany język interfejsu (PL lub EN).',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. a RODO (dobrowolna zgoda)',
        },
        {
          name: 'kb_motion',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje preferowany poziom animacji (pełne, ograniczone lub wyłączone).',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. a RODO (dobrowolna zgoda)',
        },
        {
          name: 'kb_a11y',
          category: 'Funkcjonalne',
          purpose:
            'Zapamiętuje ustawienia panelu dostępności (skala czcionki, wysoki kontrast, tryb dysleksji, podkreślanie linków).',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. a RODO (dobrowolna zgoda)',
        },
        {
          name: 'kb_music_enabled',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje, czy muzyka w tle ma być włączona czy wstrzymana.',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. a RODO (dobrowolna zgoda)',
        },
        {
          name: 'kb_music_volume',
          category: 'Funkcjonalne',
          purpose: 'Zapamiętuje wybraną głośność opcjonalnej muzyki w tle.',
          duration: '12 miesięcy',
          legalBasis: 'Art. 6 ust. 1 lit. a RODO (dobrowolna zgoda)',
        },
      ],
      manageButtonLabel: 'Zarządzaj zgodą na cookies',
      manageHelperText:
        'Możesz w dowolnym momencie zmienić lub wycofać swoją zgodę — otworzy to ponownie panel wyboru cookies.',
    },
    sectionsAfterCookies: [
      {
        id: 'embeds-links',
        number: '5.',
        title: 'Treści osadzone i odnośniki do serwisów zewnętrznych',
        paragraphs: [
          'W sekcji „O mnie” osadzony jest wideo-odtwarzacz z platformy YouTube korzystający z domeny youtube-nocookie.com (tryb rozszerzonej prywatności) oraz atrybutu loading="lazy", dzięki czemu ramka ładuje się dopiero w miarę przewijania strony w pobliże sekcji.',
          'Wyświetlenie i odtworzenie materiału w osadzonym odtwarzaczu powoduje nawiązanie połączenia z domeną youtube-nocookie.com oraz przetwarzanie danych technicznych przez Google Ireland Limited / Google LLC zgodnie z polityką prywatności Google.',
          'Serwis zawiera także odnośniki zewnętrzne prowadzące do profili i publikacji w serwisach trzecich: LinkedIn, GitHub, GitLab, itch.io, Discord oraz blog Devesol. Po opuszczeniu tej strony obowiązują polityki prywatności i zasady cookies właściwych operatorów tych serwisów.',
        ],
      },
      {
        id: 'rights',
        number: '6.',
        title: 'Twoje prawa na gruncie RODO (art. 15–22)',
        paragraphs: [
          'W związku z przetwarzaniem danych osobowych przysługują Ci następujące prawa wynikające z Rozporządzenia Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO):',
        ],
        bullets: [
          'Prawo dostępu do swoich danych oraz otrzymania ich kopii (art. 15 RODO).',
          'Prawo do sprostowania (poprawiania) nieprawidłowych lub niekompletnych danych (art. 16 RODO).',
          'Prawo do usunięcia danych — tzw. „prawo do bycia zapomnianym” (art. 17 RODO).',
          'Prawo do ograniczenia przetwarzania danych (art. 18 RODO).',
          'Prawo do przenoszenia danych (art. 20 RODO).',
          'Prawo do wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie (art. 21 RODO).',
          'Prawo do cofnięcia zgody w dowolnym momencie (art. 7 ust. 3 RODO), bez wpływu na zgodność z prawem przetwarzania dokonanego przed jej cofnięciem.',
        ],
      },
      {
        id: 'changes',
        number: '7.',
        title: 'Zmiany w polityce prywatności',
        paragraphs: [
          'Niniejsza polityka prywatności może podlegać okresowym aktualizacjom w przypadku zmian technologicznych w serwisie lub zmian obowiązujących przepisów prawa. Aktualna wersja jest zawsze opublikowana na tej podstronie wraz z datą ostatniej aktualizacji widoczną w nagłówku.',
        ],
      },
    ],
    authorityCard: {
      heading: 'Prawo do wniesienia skargi do organu nadzorczego',
      name: 'Prezes Urzędu Ochrony Danych Osobowych (UODO)',
      address: 'ul. Stanisława Moniuszki 1A, 00-014 Warszawa, Polska',
      websiteLabel: 'uodo.gov.pl',
      websiteUrl: 'https://uodo.gov.pl',
    },
  },
  en: {
    backHome: 'Back to home',
    badge: 'GDPR · Full Transparency',
    title: 'Privacy & Cookies Policy',
    subtitle:
      'Clear, comprehensive information on personal data protection and cookie usage on the portfolio of Kacper Baryłowicz, B.Eng.',
    lastUpdatedLabel: 'Last updated:',
    lastUpdatedDate: 'December 30, 2026',
    lastUpdatedIso: '2026-12-30',
    tocHeading: 'Table of contents',
    summaryTitle: 'Privacy at a glance',
    summaryPoints: [
      'This is a static website hosted on GitHub Pages — with no user accounts, no backend contact forms, and no payment processing.',
      'Zero advertising trackers, zero marketing pixels, and zero third-party behavioral analytics.',
      'First-party cookies store your consent choice and optional preferences (theme, language, motion, accessibility, music playback state, and volume).',
      'The About section embeds a lazily loaded YouTube player in privacy-enhanced mode (youtube-nocookie.com, loading="lazy").',
    ],
    sectionsBeforeCookies: [
      {
        id: 'controller',
        number: '1.',
        title: 'Data Controller',
        paragraphs: [
          'The controller of personal data processed in connection with this portfolio website is Kacper Baryłowicz, based in Katowice, Poland.',
          'For any privacy inquiries or to exercise your GDPR rights, you can contact the controller directly via email at: kacper.barylowicz@outlook.com.',
        ],
      },
      {
        id: 'scope-hosting',
        number: '2.',
        title: 'Scope of Processing & Hosting (GitHub Pages)',
        paragraphs: [
          'This website is a purely static site built and served via GitHub Pages, operated by GitHub, Inc. (88 Colin P Kelly Jr St, San Francisco, CA 94107, USA).',
          'When you visit the site, the hosting provider (GitHub, Inc.) may automatically record standard technical server access logs (such as IP address, timestamp, requested URL, HTTP status code, and browser User-Agent) to maintain service availability, security, and DDoS protection. The legal basis for this technical processing is legitimate interest under Art. 6(1)(f) GDPR.',
          'Where technical log data is transferred outside the European Economic Area (EEA), GitHub, Inc. relies on GDPR-compliant transfer safeguards, including the EU–US Data Privacy Framework (DPF) and/or Standard Contractual Clauses (SCC) approved by the European Commission.',
        ],
        bullets: [
          'No user registration or login accounts exist on this website.',
          'No backend contact forms or visitor databases are operated.',
          'No payment processing, profiling, or automated decision-making (Art. 22 GDPR) takes place.',
          'No advertising scripts, retargeting pixels, or third-party tracking analytics are loaded.',
        ],
      },
      {
        id: 'direct-email',
        number: '3.',
        title: 'Direct Email Contact',
        paragraphs: [
          'If you choose to email kacper.barylowicz@outlook.com (for example by clicking a mailto: link or using your own email client), you provide personal information (such as your email address, name, and message content) entirely voluntarily.',
          'Such correspondence is processed solely for the purpose of responding to your inquiry, professional communication, or taking steps prior to entering into a contract, pursuant to Art. 6(1)(f) GDPR (legitimate interest in handling correspondence) or Art. 6(1)(b) GDPR.',
          'Email records are retained only for as long as necessary to address your inquiry or satisfy applicable legal obligations, after which they are deleted.',
        ],
      },
    ],
    cookiesSection: {
      id: 'cookies',
      number: '4.',
      title: 'Cookies & Local Browser Preferences',
      introParagraphs: [
        'Cookies are small text files stored in your browser. This site uses a minimal set of first-party cookies configured with SameSite=Lax (and Secure on HTTPS connections).',
        'The kb_consent cookie is necessary to remember your consent choice. Optional preference cookies are stored only after you select “Accept all”. Choosing “Essential only” deletes saved preferences, including music playback state and volume. You can still change settings for the current page.',
        'The audio file is hosted by this website and plays by default at 20% volume on load (or on your first interaction if your browser blocks autoplay). You can pause it or adjust volume at any time from the header control. With your permission, cookies store playback state (kb_music_enabled) and selected volume (kb_music_volume); when optional cookies are declined, manual pausing is remembered only locally for the current tab in sessionStorage (kb_music_paused).',
      ],
      sessionStorageNote:
        'In addition, the browser may store two ephemeral keys in tab sessionStorage: kb_lang_checked (on your first visit to the homepage, to prevent redirect loops during initial browser-language detection) and kb_music_paused (remembers manual music pause for the current tab when optional cookies are declined). Neither value is ever sent to any server and both are automatically cleared when the tab closes.',
      tableCaption: 'Complete inventory of cookies used on this website',
      headers: {
        name: 'Cookie name',
        category: 'Category',
        purpose: 'Purpose',
        duration: 'Retention',
        legalBasis: 'Legal basis',
      },
      rows: [
        {
          name: 'kb_consent',
          category: 'Essential',
          purpose: 'Remembers your cookie consent decision (“all” or “essential”).',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(f) GDPR & ePrivacy (strictly necessary)',
        },
        {
          name: 'kb_theme',
          category: 'Functional',
          purpose: 'Remembers your chosen visual theme (Dark or Light).',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(a) GDPR (voluntary consent)',
        },
        {
          name: 'kb_lang',
          category: 'Functional',
          purpose: 'Remembers your preferred interface language (PL or EN).',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(a) GDPR (voluntary consent)',
        },
        {
          name: 'kb_motion',
          category: 'Functional',
          purpose: 'Remembers your selected animation level (full, reduced, or off).',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(a) GDPR (voluntary consent)',
        },
        {
          name: 'kb_a11y',
          category: 'Functional',
          purpose:
            'Remembers accessibility panel preferences (font scale, high contrast, dyslexia mode, underlined links).',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(a) GDPR (voluntary consent)',
        },
        {
          name: 'kb_music_enabled',
          category: 'Functional',
          purpose: 'Remembers whether background music should play or stay paused.',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(a) GDPR (voluntary consent)',
        },
        {
          name: 'kb_music_volume',
          category: 'Functional',
          purpose: 'Remembers the selected volume for optional background music.',
          duration: '12 months',
          legalBasis: 'Art. 6(1)(a) GDPR (voluntary consent)',
        },
      ],
      manageButtonLabel: 'Manage cookie preferences',
      manageHelperText:
        'You can update or withdraw your consent at any time — clicking this button reopens the cookie preference dialog.',
    },
    sectionsAfterCookies: [
      {
        id: 'embeds-links',
        number: '5.',
        title: 'Embedded Content & External Links',
        paragraphs: [
          'The About section includes a lazily loaded embedded YouTube player served via youtube-nocookie.com (privacy-enhanced mode) with native loading="lazy", deferring network requests until the section approaches the viewport.',
          'When the embedded player loads and plays video content, technical connection data is processed by Google Ireland Limited / Google LLC under Google’s privacy policy.',
          'This website also contains external links to third-party platforms: LinkedIn, GitHub, GitLab, itch.io, Discord, and the Devesol blog. Once you follow an external link, the privacy and cookie policies of those respective operators apply.',
        ],
      },
      {
        id: 'rights',
        number: '6.',
        title: 'Your Data Subject Rights (GDPR Art. 15–22)',
        paragraphs: [
          'Under Regulation (EU) 2016/679 (General Data Protection Regulation — GDPR), you have the following rights regarding your personal data:',
        ],
        bullets: [
          'Right of access to your personal data and to obtain a copy (Art. 15 GDPR).',
          'Right to rectification of inaccurate or incomplete data (Art. 16 GDPR).',
          'Right to erasure — “right to be forgotten” (Art. 17 GDPR).',
          'Right to restriction of processing (Art. 18 GDPR).',
          'Right to data portability (Art. 20 GDPR).',
          'Right to object to processing based on legitimate interest (Art. 21 GDPR).',
          'Right to withdraw consent at any time (Art. 7(3) GDPR) without affecting the lawfulness of prior processing.',
        ],
      },
      {
        id: 'changes',
        number: '7.',
        title: 'Changes to This Policy',
        paragraphs: [
          'This privacy policy may be updated periodically to reflect technical changes on the website or updates to applicable data protection laws. The current version is always available on this page, with the effective date shown at the top.',
        ],
      },
    ],
    authorityCard: {
      heading: 'Right to lodge a complaint with a supervisory authority',
      name: 'President of the Personal Data Protection Office (Prezes Urzędu Ochrony Danych Osobowych — UODO)',
      address: 'ul. Stanisława Moniuszki 1A, 00-014 Warsaw, Poland',
      websiteLabel: 'uodo.gov.pl',
      websiteUrl: 'https://uodo.gov.pl',
    },
  },
};

export function getPrivacyDocument(locale: Locale): PrivacyDocument {
  return PRIVACY_DOCS[locale];
}
