import { describe, expect, test } from 'vitest';
import { z } from 'astro/zod';
import {
  artifactSchema,
  profileSchema,
  projectSchema,
} from '../../src/content/schemas';

const schema = projectSchema(() => z.string());
const minimal = {
  title: 'T',
  summary: 'S',
  track: 'ai',
  featured: false,
  year: 2026,
  stack: [],
  caseStudy: false,
};

describe('projectSchema', () => {
  test('accepts a minimal valid project', () => {
    expect(schema.safeParse(minimal).success).toBe(true);
  });
  test('rejects an unknown track', () => {
    expect(schema.safeParse({ ...minimal, track: 'ia' }).success).toBe(false);
  });
  test('rejects secondaryTrack equal to track', () => {
    expect(schema.safeParse({ ...minimal, secondaryTrack: 'ai' }).success).toBe(false);
  });
  test('rejects report without leading /reports/', () => {
    expect(schema.safeParse({ ...minimal, report: 'reports/x.pdf' }).success).toBe(false);
  });
});

describe('artifactSchema', () => {
  test('rejects asr-decoding with 2 stages', () => {
    const stage = { label: 'a', hypothesis: 'b', wer: '1%', note: 'n' };
    expect(
      artifactSchema.safeParse({ kind: 'asr-decoding', reference: 'r', stages: [stage, stage] }).success,
    ).toBe(false);
  });
  test('rejects complaint-normalizer score above 1', () => {
    expect(
      artifactSchema.safeParse({
        kind: 'complaint-normalizer',
        raw: 'r',
        normalized: 'n',
        scores: [{ pillar: 'p', score: 1.2, threshold: 0.5 }],
      }).success,
    ).toBe(false);
  });
  test('accepts complaint-normalizer without scores', () => {
    expect(
      artifactSchema.safeParse({ kind: 'complaint-normalizer', raw: 'r', normalized: 'n' }).success,
    ).toBe(true);
  });
  test('accepts rag-answer', () => {
    expect(
      artifactSchema.safeParse({
        kind: 'rag-answer',
        question: 'q',
        answer: 'a [1]',
        sources: ['Title Regulations, chunk 12'],
      }).success,
    ).toBe(true);
  });
});

describe('profileSchema', () => {
  test('rejects a phone key', () => {
    expect(
      profileSchema.safeParse({
        name: 'N',
        headline: ['a', 'b'],
        context: 'c',
        email: 'a@b.co',
        linkedin: 'https://x.y',
        github: 'https://x.y',
        cv: { ai: '/cv/ai-ml.pdf', software: '/cv/software.pdf' },
        phone: '123',
      }).success,
    ).toBe(false);
  });
});
