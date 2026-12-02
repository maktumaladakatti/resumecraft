import type { ResumeContent } from '../../lib/types';
import { nonBlank } from '../../lib/schema';

/** Shared view-model for preview + PDF: blank entries and empty sections are omitted (FR-05). */
export interface VisibleResume {
  fullName: string;
  contactLine: string[];
  summary: string;
  education: ResumeContent['education'];
  skills: string[];
  projects: ResumeContent['projects'];
  experience: ResumeContent['experience'];
  certifications: ResumeContent['certifications'];
}

export function visibleResume(content: ResumeContent): VisibleResume {
  const p = content.personal;
  const contactLine = [p.email, p.phone, p.location, p.url]
    .map((s) => (s ?? '').trim())
    .filter((s) => s.length > 0);
  return {
    fullName: p.fullName.trim(),
    contactLine,
    summary: content.summary.trim(),
    education: nonBlank(content.education),
    skills: content.skills.map((s) => s.trim()).filter(Boolean),
    projects: nonBlank(content.projects),
    experience: nonBlank(content.experience),
    certifications: nonBlank(content.certifications),
  };
}

export function isEmptyResume(v: VisibleResume): boolean {
  return (
    !v.fullName &&
    v.contactLine.length === 0 &&
    !v.summary &&
    v.education.length === 0 &&
    v.skills.length === 0 &&
    v.projects.length === 0 &&
    v.experience.length === 0 &&
    v.certifications.length === 0
  );
}
