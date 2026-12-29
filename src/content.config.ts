import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const localizedString = z.object({
  pl: z.string().min(1),
  en: z.string().min(1),
});

const localizedDetail = z.object({
  overview: z.string().min(1),
  challenge: z.string().min(1),
  solution: z.string().min(1),
  architecture: z.string().min(1),
  highlights: z.array(z.string().min(1)).min(1),
  tech: z.array(z.string().min(1)).min(1),
  outcomes: z.array(z.string().min(1)).min(1),
});

const projectImage = z.object({
  src: z.string().min(1),
  alt: localizedString,
});

const projectVideo = z.object({
  src: z.string().min(1),
  poster: z.string().optional(),
  label: localizedString.optional(),
});

const projectYoutubeEmbed = z.object({
  videoId: z.string().min(1),
  title: localizedString,
});

const projectLinks = z.object({
  github: z.string().url().optional(),
  gitlab: z.string().url().optional(),
  itchio: z.string().url().optional(),
  documentation: z.string().url().optional(),
  download: z.string().url().optional(),
  demo: z.string().url().optional(),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/projects' }),
  schema: z.object({
    slug: z.string().min(1),
    order: z.number().int().positive(),
    featured: z.boolean().default(false),
    category: z.enum(['qa-engineering', 'ai-automation', 'games-hacks']),
    startDate: z.string().min(1),
    updatedDate: z.string().min(1),
    tags: z.array(z.string().min(1)).min(1),
    title: localizedString,
    brief: localizedString,
    description: z.object({
      pl: localizedDetail,
      en: localizedDetail,
    }),
    images: z.array(projectImage).default([]),
    video: projectVideo.optional(),
    youtubeEmbed: projectYoutubeEmbed.optional(),
    showThesisDiagram: z.boolean().default(false),
    links: projectLinks.default({}),
  }),
});

export const collections = {
  projects,
};
