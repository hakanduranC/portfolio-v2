import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    ogImage: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    url: z.union([z.string().url(), z.string().regex(/^\/(?!\/)/)]).optional(),
    urlLabel: z.string().default('Visit'),
    repo: z.string().url().optional(),
    image: z.string().optional(),
    logo: z.string().optional(),
    context: z.string().optional(),
    period: z.string().optional(),
    featured: z.boolean().default(false),
    architecture: z.boolean().default(false),
    hackathon: z.boolean().default(false),
    order: z.number().default(0),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/experience' }),
  schema: z.object({
    company: z.string(),
    roles: z.array(z.object({ title: z.string(), period: z.string() })).min(1),
    type: z.string(),
    location: z.string(),
    logo: z.string(),
    bullets: z.array(z.string()),
    tools: z.array(z.string()),
    order: z.number(),
  }),
});

const education = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/education' }),
  schema: z.object({
    institution: z.string(),
    degree: z.string(),
    period: z.string(),
    location: z.string(),
    focus: z.string().optional(),
    logo: z.string(),
    current: z.boolean().default(false),
    order: z.number(),
  }),
});

const references = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/references' }),
  schema: z.object({
    company: z.string(),
    label: z.string(),
    quote: z.string(),
    signers: z.array(z.object({ name: z.string(), role: z.string() })),
    translated: z.boolean().default(false),
    logo: z.string(),
    date: z.string(),
    pdf: z.string(),
    order: z.number(),
  }),
});

const skills = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/skills' }),
  schema: z.object({
    title: z.string(),
    icon: z.enum(['cpu', 'cloud', 'data', 'code', 'layers', 'speech']),
    items: z.array(z.union([z.string(), z.object({ name: z.string(), level: z.string() })])),
    order: z.number(),
  }),
});

export const collections = { blog, projects, experience, education, references, skills };
