import { z } from 'zod';
import type { ResumeContent } from './types';
import { emptyContent } from './types';

const str = z.string().catch('');

export const personalSchema = z.object({
  fullName: str,
  email: str,
  phone: str,
  location: str,
  url: str,
});

export const educationSchema = z.object({
  institution: str,
  degree: str,
  year: str,
});

export const projectSchema = z.object({
  name: str,
  description: str,
  url: str,
});

export const experienceSchema = z.object({
  organization: str,
  role: str,
  dates: str,
  description: str,
});

export const certificationSchema = z.object({
  name: str,
  issuer: str,
  year: str,
  url: str,
});

/** Lenient draft schema: parses stored JSONB into a complete, safe ResumeContent. */
export const resumeContentSchema = z.object({
  personal: personalSchema.catch(emptyContent().personal),
  summary: str,
  education: z.array(educationSchema).catch([]),
  skills: z.array(z.string()).catch([]),
  projects: z.array(projectSchema).catch([]),
  experience: z.array(experienceSchema).catch([]),
  certifications: z.array(certificationSchema).catch([]),
});

export function parseContent(raw: unknown): ResumeContent {
  const parsed = resumeContentSchema.safeParse(raw ?? {});
  if (parsed.success) return parsed.data as ResumeContent;
  return emptyContent();
}

/** Strict export schema (FR-11): nonblank full name + valid contact email. */
export const exportSchema = z.object({
  personal: z.object({
    fullName: z.string().trim().min(1, 'Enter your full name before downloading.'),
    email: z
      .string()
      .trim()
      .min(1, 'Enter a contact email before downloading.')
      .email('Enter a valid contact email, like name@example.com.'),
  }),
});

export type ExportIssue = { path: 'fullName' | 'email'; message: string };

export function validateForExport(content: ResumeContent): ExportIssue[] {
  const result = exportSchema.safeParse({ personal: content.personal });
  if (result.success) return [];
  return result.error.issues
    .map((i) => {
      const field = i.path[i.path.length - 1];
      if (field === 'fullName' || field === 'email') {
        return { path: field as 'fullName' | 'email', message: i.message };
      }
      return null;
    })
    .filter((x): x is ExportIssue => x !== null);
}

/** Split the editor's comma-separated skills input into a clean list. */
export function parseSkills(input: string): string[] {
  return input
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** A section/entry counts as blank when every field is whitespace. */
export function isBlankEntry(entry: object): boolean {
  return Object.values(entry as Record<string, unknown>).every(
    (v) => typeof v !== 'string' || v.trim() === '',
  );
}

export function nonBlank<T extends object>(entries: T[]): T[] {
  return entries.filter((e) => !isBlankEntry(e));
}
