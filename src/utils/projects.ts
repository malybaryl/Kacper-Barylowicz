import type { CollectionEntry } from 'astro:content';
import type { Locale } from './paths';

export type ProjectEntry = CollectionEntry<'projects'>;
export type ProjectCategory = ProjectEntry['data']['category'];

export const PROJECT_CATEGORY_LABELS: Record<
  Locale,
  Record<'all' | ProjectCategory, string>
> = {
  pl: {
    all: 'Wszystkie',
    'qa-engineering': 'QA & Inżynieria',
    'ai-automation': 'AI & Automatyzacja',
    'games-hacks': 'Gry & Hackathony',
  },
  en: {
    all: 'All',
    'qa-engineering': 'QA & Engineering',
    'ai-automation': 'AI & Automation',
    'games-hacks': 'Games & Hackathons',
  },
};

/**
 * Sorts projects by featured flag first (when requested) and then ascending `order`.
 */
export function sortProjects(entries: ProjectEntry[]): ProjectEntry[] {
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

/**
 * Finds the top N most similar projects scored by shared tags and matching category.
 */
export function getSimilarProjects(
  current: ProjectEntry,
  allProjects: ProjectEntry[],
  limit = 3
): ProjectEntry[] {
  const currentTags = new Set(current.data.tags.map((tag) => tag.toLowerCase()));

  return allProjects
    .filter((candidate) => candidate.data.slug !== current.data.slug)
    .map((candidate) => {
      const sharedTags = candidate.data.tags.filter((tag) =>
        currentTags.has(tag.toLowerCase())
      ).length;
      const sameCategory = candidate.data.category === current.data.category ? 1 : 0;
      const featuredBonus = candidate.data.featured ? 0.25 : 0;
      const score = sharedTags * 3 + sameCategory * 2 + featuredBonus;
      return { candidate, score, sharedTags };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.candidate.data.order - b.candidate.data.order;
    })
    .slice(0, limit)
    .map((item) => item.candidate);
}

/**
 * Formats an ISO date string (YYYY-MM-DD or YYYY-MM) into a localized month & year label.
 */
export function formatProjectDate(dateStr: string, locale: Locale): string {
  const parts = dateStr.split('-').map((part) => Number.parseInt(part, 10));
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return dateStr;
  }

  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] || 1));
  return new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a localized full date (day, short month, year).
 * Falls back to `formatProjectDate` when only YYYY-MM is provided.
 */
export function formatProjectFullDate(dateStr: string, locale: Locale): string {
  const parts = dateStr.split('-').map((part) => Number.parseInt(part, 10));
  if (parts.length < 3 || Number.isNaN(parts[0]) || Number.isNaN(parts[1]) || Number.isNaN(parts[2])) {
    return formatProjectDate(dateStr, locale);
  }

  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
