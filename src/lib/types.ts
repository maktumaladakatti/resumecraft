export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  url: string;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  year: string;
}

export interface ProjectEntry {
  name: string;
  description: string;
  url: string;
}

export interface ExperienceEntry {
  organization: string;
  role: string;
  dates: string;
  description: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  year: string;
  url: string;
}

export interface ResumeContent {
  personal: PersonalInfo;
  summary: string;
  education: EducationEntry[];
  skills: string[];
  projects: ProjectEntry[];
  experience: ExperienceEntry[];
  certifications: CertificationEntry[];
}

export type TemplateId = 'classic' | 'modern';

export interface ResumeRecord {
  id: string;
  ownerId: string;
  title: string;
  template: TemplateId;
  content: ResumeContent;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeMeta {
  id: string;
  title: string;
  template: TemplateId;
  updatedAt: string;
}

export function emptyContent(): ResumeContent {
  return {
    personal: { fullName: '', email: '', phone: '', location: '', url: '' },
    summary: '',
    education: [],
    skills: [],
    projects: [],
    experience: [],
    certifications: [],
  };
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}
