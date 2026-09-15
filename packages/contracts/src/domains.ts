import { z } from 'zod';

/**
 * Canonical educational domain catalogue — master §3.
 *
 * 34 approved domains, therefore 34 Teacher Agents (master §4.2). This is the
 * single source of truth for domain identity; Teacher Agent routing, curriculum
 * ownership and assessment ownership all key off these slugs.
 */

export const DOMAIN_SLUGS = [
  'ai',
  'llm',
  'prompt-engineering',
  'ai-agents',
  'rag-and-embedding',
  'machine-learning',
  'deep-learning',
  'python',
  'programming-and-algorithms',
  'web-development',
  'backend-and-api',
  'frontend',
  'databases',
  'linux',
  'networking',
  'cybersecurity',
  'devops',
  'docker-and-kubernetes',
  'cloud-computing',
  'git-and-github',
  'software-architecture',
  'system-design',
  'data-science',
  'data-engineering',
  'mathematics-and-statistics',
  'technical-english',
  'problem-solving',
  'research-and-learning-skills',
  'productivity-and-time-management',
  'business-and-entrepreneurship',
  'financial-literacy',
  'communication-skills',
  'critical-thinking',
  'research-and-paper-reading',
] as const;

export const DomainSlugSchema = z.enum(DOMAIN_SLUGS);

/**
 * Converts a slug into an identifier token that satisfies the identifier
 * pattern, so derived identifiers (for example Teacher Agent ids) stay stable.
 */
export const toIdToken = (value: string): string => {
  const token = value.toLowerCase().replace(/[^a-z0-9]/g, '');
  return token.length >= 3 ? token : token.padEnd(3, '0');
};

export const teacherAgentIdForDomain = (slug: DomainSlug): string => `agn_teacher-${toIdToken(slug)}`;

export const DomainSchema = z.object({
  id: z.string().regex(/^dom_/, 'expected a dom_* identifier'),
  slug: DomainSlugSchema,
  label: z.string().min(1),
  teacher_agent_id: z.string().regex(/^agn_teacher-[a-z0-9]+$/),
  scope_note: z.string().min(1).optional(),
});

export type DomainSlug = (typeof DOMAIN_SLUGS)[number];
export type EducationDomain = z.infer<typeof DomainSchema>;

export const DOMAIN_CATALOG: readonly EducationDomain[] = DOMAIN_SLUGS.map((slug, index) => ({
  id: `dom_${String(index + 1).padStart(3, '0')}${toIdToken(slug)}`,
  slug,
  label: slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' '),
  teacher_agent_id: teacherAgentIdForDomain(slug),
}));

export const domainBySlug = (slug: DomainSlug): EducationDomain | undefined =>
  DOMAIN_CATALOG.find((domain) => domain.slug === slug);
