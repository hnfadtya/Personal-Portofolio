import { z } from 'astro/zod';

const month = z.string().regex(/^\d{4}-\d{2}$/);

export const trackSchema = z.enum(['ai', 'software']);

export const factSchema = z.object({
  value: z.string(),
  label: z.string(),
  emphasis: z.boolean().optional(),
});

export const artifactSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('asr-decoding'),
    reference: z.string(),
    stages: z
      .array(
        z.object({
          label: z.string(),
          hypothesis: z.string(),
          wer: z.string(),
          note: z.string(),
        }),
      )
      .length(3),
  }),
  z.object({
    kind: z.literal('possession-timeline'),
    rows: z.array(
      z.object({
        label: z.string(),
        segments: z.array(
          z.object({
            team: z.enum(['home', 'away', 'dead']),
            frames: z.number().positive(),
          }),
        ),
      }),
    ),
  }),
  z.object({
    kind: z.literal('complaint-normalizer'),
    raw: z.string(),
    normalized: z.string(),
    scores: z
      .array(
        z.object({
          pillar: z.string(),
          score: z.number().min(0).max(1),
          threshold: z.number().min(0).max(1),
        }),
      )
      .optional(),
  }),
  z.object({
    kind: z.literal('rag-answer'),
    question: z.string(),
    answer: z.string(),
    sources: z.array(z.string()),
  }),
]);

// `img` is the image() helper Astro passes to schema functions.
export const projectSchema = (img: () => z.ZodTypeAny) =>
  z
    .object({
      title: z.string(),
      summary: z.string(),
      track: trackSchema,
      secondaryTrack: trackSchema.optional(),
      featured: z.boolean(),
      order: z.number().optional(),
      year: z.number(),
      context: z.string().optional(),
      role: z.string().optional(),
      facts: z.array(factSchema).optional(),
      stack: z.array(z.string()),
      links: z
        .object({ repo: z.string().url().optional(), demo: z.string().url().optional() })
        .optional(),
      cover: img().optional(),
      gallery: z.array(img()).optional(),
      architecture: img().optional(),
      report: z.string().startsWith('/reports/').optional(),
      artifact: artifactSchema.optional(),
      caseStudy: z.boolean(),
    })
    .refine((p) => p.secondaryTrack !== p.track, {
      message: 'secondaryTrack must differ from track',
      path: ['secondaryTrack'],
    });

export const experienceSchema = z.object({
  role: z.string(),
  org: z.string(),
  unit: z.string().optional(),
  start: month,
  end: z.union([month, z.literal('present')]),
  summary: z.string(),
  configReview: z
    .object({
      changes: z.array(z.object({ key: z.string(), before: z.string(), after: z.string() })),
    })
    .optional(),
});

export const achievementSchema = z.object({
  rank: z.string(),
  title: z.string(),
  organizer: z.string(),
  date: month,
  project: z.string().optional(),
});

export const organizationSchema = z.object({
  org: z.string(),
  role: z.string(),
  start: month,
  end: month,
});

export const profileSchema = z
  .object({
    name: z.string(),
    headline: z.tuple([z.string(), z.string()]),
    context: z.string(),
    email: z.string().email(),
    linkedin: z.string().url(),
    github: z.string().url(),
    cv: z.object({ ai: z.literal('/cv/ai-ml.pdf'), software: z.literal('/cv/software.pdf') }),
    education: z.object({
      school: z.string(),
      degree: z.string(),
      start: month,
      end: month,
      note: z.string().optional(),
    }),
    skills: z.array(z.object({ group: z.string(), items: z.array(z.string()) })),
  })
  .strict();
