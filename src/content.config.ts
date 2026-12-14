import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({
    base: './src/content/articles',
    pattern: ['**/*.md', '!**/example.md'],
    // O arquivo pode ter um prefixo numérico (ex.: "7.nome-do-ensaio.md") só para organizar
    // a pasta; a URL do ensaio usa apenas o nome, sem o número.
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d+\./, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    pinned: z.boolean().default(false),
    gravitas: z.enum(['levis', 'modicus', 'gravis']).optional(),
    aphorismus: z.string().optional(),
    resumo: z.string().optional(),
    book: z.string().optional(),
    scholia: z
      .array(
        z.object({
          term: z.string(),
          etymology: z.string(),
          meaning: z.string(),
        })
      )
      .optional(),
  }),
});

const books = defineCollection({
  loader: glob({
    base: './src/content/books',
    pattern: ['**/*.md', '!**/example.md'],
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d+\./, ''),
  }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    status: z.enum(['lendo', 'lido']).default('lendo'),
    startedAt: z.coerce.date().optional(),
    finishedAt: z.coerce.date().optional(),
    currentPage: z.number().int().nonnegative().optional(),
    totalPages: z.number().int().positive().optional(),
    progress: z.string().optional(),
    cover: z.string().optional(),
    note: z.string().optional(),
  }),
});

const quotes = defineCollection({
  loader: glob({
    base: './src/content/quotes',
    pattern: ['**/*.md', '!**/example.md'],
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d+\./, ''),
  }),
  schema: z.object({
    quote: z.string(),
    author: z.string(),
    source: z.string().optional(),
    date: z.coerce.date().optional(),
  }),
});

export const collections = { articles, books, quotes };
