import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const InternalRoute = z
  .string()
  .regex(/^\/([a-z0-9-]+\/)*$/, 'Internal link must start and end with "/"');

const ExternalOrInternalUrl = z.union([z.url(), InternalRoute]);

const MediaSchema = z.object({
  src: z
    .string()
    .regex(/^\/images\/.+\.(png|webp|avif|jpg|jpeg|mp4|webm)$/, 'Media must live under /images/'),
  alt: z.string().min(8).max(160),
  kind: z.enum(['image', 'video']).default('image'),
  /** Use 'contain' for charts/diagrams so axis labels never clip; 'cover' for full-bleed UI/covers. */
  fit: z.enum(['cover', 'contain']).default('cover'),
  /** 'light' dims bright white figures gently in dark mode so rectangles do not glare. */
  tone: z.enum(['dark', 'light']).default('dark'),
  poster: z
    .string()
    .regex(/^\/images\/.+\.(png|webp|avif|jpg|jpeg)$/)
    .optional(),
  /** True while waiting for Ali's final screenshot/video; blocks `npm run verify:release`. */
  pendingAliAsset: z.boolean().default(false),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z
    .object({
      title: z.string().min(3).max(72),
      summary: z.string().min(20).max(160),
      category: z.enum([
        'optimization',
        'rl-env',
        'library',
        'game',
        'app',
        'commercial-bot',
      ]),
      /** Visitor interest world used on the visual-first homepage and /projects/ groupings. */
      world: z.enum(['bots-systems', 'optimization-now', 'games', 'tools']),
      actionVerb: z.enum([
        'Read Paper',
        'Run Demo',
        'Play',
        'Inspect Code',
        'View Product',
        'Explore Build',
      ]),
      status: z.enum(['building', 'active', 'maintained', 'research', 'archived']),
      audience: z.enum(['hub', 'commercial', 'both']).default('hub'),
      featured: z.boolean().default(false),
      featuredOrder: z.number().int().min(1).max(10).optional(),
      hasCaseStudy: z.boolean().default(false),
      year: z.number().int().min(2020).max(2035),
      lastUpdated: z.coerce.date(),
      stack: z.array(z.string().min(1).max(28)).min(1).max(5),
      keyMetric: z.string().max(48).optional(),
      /** First-class visual asset — required for every featured project. */
      media: MediaSchema.optional(),
      /** Optional conversation invitation for active/building work. */
      conversationPrompt: z.string().max(150).optional(),
      links: z.object({
        demo: ExternalOrInternalUrl.optional(),
        repo: z.url().optional(),
        paper: ExternalOrInternalUrl.optional(),
        product: ExternalOrInternalUrl.optional(),
      }),
      ogTitle: z.string().max(70).optional(),
      ogDescription: z.string().max(160).optional(),
      ogImage: z
        .string()
        .regex(/^\/og\/.+\.(png|webp)$/)
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (data.featured) {
        if (data.featuredOrder === undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['featuredOrder'],
            message: 'Featured projects must declare featuredOrder (1-10).',
          });
        }

        if (!data.media) {
          ctx.addIssue({
            code: 'custom',
            path: ['media'],
            message: 'Visual-first rule: every featured project must declare a media asset.',
          });
        }

        const primaryByVerb = {
          Play: data.links.demo,
          'Run Demo': data.links.demo,
          'Inspect Code': data.links.repo,
          'Read Paper': data.links.paper ?? (data.hasCaseStudy ? '/case-study/' : undefined),
          'View Product': data.links.product,
          'Explore Build': data.hasCaseStudy ? '/case-study/' : undefined,
        };

        if (!primaryByVerb[data.actionVerb]) {
          ctx.addIssue({
            code: 'custom',
            path: ['links'],
            message: `Featured project with actionVerb "${data.actionVerb}" must supply its matching proof link.`,
          });
        }
      }

      if (data.hasCaseStudy || data.audience !== 'hub') {
        if (!data.ogTitle || !data.ogDescription || !data.ogImage) {
          ctx.addIssue({
            code: 'custom',
            path: ['ogTitle'],
            message:
              'Projects with a case study or commercial audience must explicitly set ogTitle, ogDescription, and ogImage.',
          });
        }
      }
    }),
});

export const collections = { projects };
