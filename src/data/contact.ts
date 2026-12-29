import type { Locale } from '../utils/paths';
import { SOCIAL_LINKS } from '../i18n/ui';

export type SocialIconId = 'linkedin' | 'github' | 'gitlab' | 'itchio' | 'discord';

export interface ContactSocialCard {
  id: SocialIconId;
  name: string;
  handle: string;
  href: string;
  description: Record<Locale, string>;
}

export interface ContactCopy {
  stageBadge: string;
  pipelineStatus: string;
  heading: string;
  subtitle: string;
  directEmailHeading: string;
  directEmailHint: string;
  sendEmailCta: string;
  copyEmailCta: string;
  copiedToast: string;
  copyErrorToast: string;
  socialsHeading: string;
  locationLabel: string;
  locationValue: string;
  availabilityLabel: string;
  availabilityValue: string;
  openExternalSrOnly: string;
}

export const CONTACT_EMAIL = SOCIAL_LINKS.email;

export const CONTACT_SOCIALS: readonly ContactSocialCard[] = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: '/in/kacperbarylowicz',
    href: SOCIAL_LINKS.linkedin,
    description: {
      pl: 'Profil zawodowy, rekomendacje i wiadomości bezpośrednie',
      en: 'Professional profile, recommendations, and direct messages',
    },
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: '@malybaryl',
    href: SOCIAL_LINKS.github,
    description: {
      pl: 'Repozytoria open-source, automatyzacja testów i projekty AI',
      en: 'Open-source repositories, test automation, and AI projects',
    },
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    handle: '@malybaryl',
    href: SOCIAL_LINKS.gitlab,
    description: {
      pl: 'Projekty uczelniane, CI/CD pipelines i archiwum kodu',
      en: 'University projects, CI/CD pipelines, and code archive',
    },
  },
  {
    id: 'itchio',
    name: 'itch.io',
    handle: 'sipmleecodee',
    href: SOCIAL_LINKS.itchio,
    description: {
      pl: 'Gry z game jamów i autorskie eksperymenty gamedev',
      en: 'Game jam entries and indie gamedev experiments',
    },
  },
  {
    id: 'discord',
    name: 'Discord',
    handle: 'discord.gg/Htk2nmbRRK',
    href: SOCIAL_LINKS.discord,
    description: {
      pl: 'Szybki kontakt na serwerze społeczności i rozmowy techniczne',
      en: 'Quick chat on the community server and technical discussions',
    },
  },
] as const;

const COPY: Record<Locale, ContactCopy> = {
  pl: {
    stageBadge: '08 / deploy',
    pipelineStatus: 'all checks passed · ready to collaborate',
    heading: 'Porozmawiajmy o Twoim projekcie lub zespole',
    subtitle:
      'Bez formularzy i pośredników — napisz bezpośrednio na e-mail lub złap mnie na jednym z poniższych profili. Chętnie porozmawiam o QA, automatyzacji, AI i architekturze testów.',
    directEmailHeading: 'Bezpośredni kontakt e-mail',
    directEmailHint: 'Zazwyczaj odpowiadam w ciągu 24–48 godzin roboczych.',
    sendEmailCta: 'Napisz e-mail',
    copyEmailCta: 'Kopiuj e-mail',
    copiedToast: '✓ Skopiowano adres e-mail',
    copyErrorToast: 'Nie udało się skopiować — zaznacz adres ręcznie.',
    socialsHeading: 'Profile i kanały',
    locationLabel: 'Lokalizacja',
    locationValue: 'Katowice, Polska',
    availabilityLabel: 'Tryb współpracy',
    availabilityValue: 'Zdalnie / Hybrydowo',
    openExternalSrOnly: '(otwiera się w nowej karcie)',
  },
  en: {
    stageBadge: '08 / deploy',
    pipelineStatus: 'all checks passed · ready to collaborate',
    heading: 'Let’s talk about your project or team',
    subtitle:
      'No bloated contact forms or middlemen — email me directly or reach out via any of the profiles below. Happy to discuss QA engineering, automation, AI workflows, and test architecture.',
    directEmailHeading: 'Direct email',
    directEmailHint: 'I typically reply within 24–48 business hours.',
    sendEmailCta: 'Send email',
    copyEmailCta: 'Copy email',
    copiedToast: '✓ Email copied',
    copyErrorToast: 'Could not copy automatically — please copy the address manually.',
    socialsHeading: 'Profiles & channels',
    locationLabel: 'Location',
    locationValue: 'Katowice, Poland',
    availabilityLabel: 'Work mode',
    availabilityValue: 'Remote / Hybrid',
    openExternalSrOnly: '(opens in a new tab)',
  },
};

export function getContactCopy(locale: Locale): ContactCopy {
  return COPY[locale];
}
