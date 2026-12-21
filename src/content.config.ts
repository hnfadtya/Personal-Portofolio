import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import {
  achievementSchema,
  experienceSchema,
  organizationSchema,
  profileSchema,
  projectSchema,
} from './content/schemas';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) => projectSchema(image),
});

const experience = defineCollection({
  loader: file('src/content/experience.yaml'),
  schema: experienceSchema,
});

const achievements = defineCollection({
  loader: file('src/content/achievements.yaml'),
  schema: achievementSchema,
});

const organizations = defineCollection({
  loader: file('src/content/organizations.yaml'),
  schema: organizationSchema,
});

// The file loader needs an id-keyed map, so profile is keyed by `main`.
const profile = defineCollection({
  loader: file('src/content/profile.yaml'),
  schema: profileSchema,
});

export const collections = { projects, experience, achievements, organizations, profile };
