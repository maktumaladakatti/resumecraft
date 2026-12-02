import { supabase, isDemoMode } from './supabase';
import { parseContent } from './schema';
import type { ResumeContent, ResumeMeta, ResumeRecord, TemplateId } from './types';
import { newId } from './types';

/**
 * Data layer: one interface, two implementations.
 * - Supabase mode: Supabase Auth + the `resumes` table (RLS enforces ownership).
 * - Demo mode: local accounts + resumes in localStorage, same interface,
 *   so the complete workflow works with zero setup.
 */

export interface AppUser {
  id: string;
  email: string;
}

export type SignUpOutcome =
  | { kind: 'session'; user: AppUser }
  | { kind: 'confirm-email' };

type AuthListener = (user: AppUser | null) => void;
const listeners = new Set<AuthListener>();
function emit(user: AppUser | null) {
  listeners.forEach((fn) => fn(user));
}
export function onAuthChange(fn: AuthListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* ------------------------------------------------------------------ */
/* Demo-mode storage                                                   */
/* ------------------------------------------------------------------ */

interface DemoUserRecord {
  id: string;
  email: string;
  password: string;
}

const LS_USERS = 'resumecraft.demo.users';
const LS_SESSION = 'resumecraft.demo.session';
const LS_RESUMES = 'resumecraft.demo.resumes';

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function demoUsers(): DemoUserRecord[] {
  return readJSON<DemoUserRecord[]>(LS_USERS, []);
}
function demoResumes(): ResumeRecord[] {
  return readJSON<ResumeRecord[]>(LS_RESUMES, []);
}
function saveDemoResumes(rows: ResumeRecord[]) {
  writeJSON(LS_RESUMES, rows);
}
function demoSessionUser(): AppUser | null {
  const id = localStorage.getItem(LS_SESSION);
  if (!id) return null;
  const user = demoUsers().find((u) => u.id === id);
  return user ? { id: user.id, email: user.email } : null;
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export async function getCurrentUser(): Promise<AppUser | null> {
  if (isDemoMode) return demoSessionUser();
  const { data } = await supabase!.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email ?? '' } : null;
}

export async function signUp(email: string, password: string): Promise<SignUpOutcome> {
  if (isDemoMode) {
    const users = demoUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists. Try logging in instead.');
    }
    const record: DemoUserRecord = { id: newId(), email, password };
    users.push(record);
    writeJSON(LS_USERS, users);
    // Demo mode has no email server, so accounts are confirmed immediately.
    localStorage.setItem(LS_SESSION, record.id);
    const user = { id: record.id, email: record.email };
    emit(user);
    return { kind: 'session', user };
  }
  const { data, error } = await supabase!.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin + '/login' },
  });
  if (error) throw new Error(error.message);
  if (data.session && data.user) {
    return { kind: 'session', user: { id: data.user.id, email: data.user.email ?? email } };
  }
  // No session means email confirmation is required (FR-01).
  return { kind: 'confirm-email' };
}

export async function signIn(email: string, password: string): Promise<AppUser> {
  if (isDemoMode) {
    const record = demoUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!record || record.password !== password) {
      throw new Error('Invalid email or password. Check both and try again.');
    }
    localStorage.setItem(LS_SESSION, record.id);
    const user = { id: record.id, email: record.email };
    emit(user);
    return user;
  }
  const { data, error } = await supabase!.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  const user = { id: data.user.id, email: data.user.email ?? email };
  emit(user);
  return user;
}

export async function signOut(): Promise<void> {
  if (isDemoMode) {
    localStorage.removeItem(LS_SESSION);
    emit(null);
    return;
  }
  await supabase!.auth.signOut();
  emit(null);
}

/* ------------------------------------------------------------------ */
/* Resumes                                                             */
/* ------------------------------------------------------------------ */

interface ResumeRow {
  id: string;
  owner_id: string;
  title: string;
  template: string;
  content: unknown;
  created_at: string;
  updated_at: string;
}

function rowToRecord(row: ResumeRow): ResumeRecord {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    template: row.template === 'modern' ? 'modern' : 'classic',
    content: parseContent(row.content),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listResumes(user: AppUser): Promise<ResumeMeta[]> {
  if (isDemoMode) {
    return demoResumes()
      .filter((r) => r.ownerId === user.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((r) => ({ id: r.id, title: r.title, template: r.template, updatedAt: r.updatedAt }));
  }
  const { data, error } = await supabase!
    .from('resumes')
    .select('id,title,template,updated_at')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id as string,
    title: r.title as string,
    template: (r.template === 'modern' ? 'modern' : 'classic') as TemplateId,
    updatedAt: r.updated_at as string,
  }));
}

export async function getResume(user: AppUser, id: string): Promise<ResumeRecord | null> {
  if (isDemoMode) {
    const row = demoResumes().find((r) => r.id === id && r.ownerId === user.id);
    return row ? { ...row, content: parseContent(row.content) } : null;
  }
  const { data, error } = await supabase!
    .from('resumes')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null; // missing and inaccessible look the same (FR-03)
  return rowToRecord(data as ResumeRow);
}

export async function saveResume(
  user: AppUser,
  draft: { id: string; title: string; template: TemplateId; content: ResumeContent },
  exists: boolean,
): Promise<ResumeRecord> {
  const title = draft.title.trim() || 'Untitled resume';
  if (isDemoMode) {
    const rows = demoResumes();
    const now = new Date().toISOString();
    const idx = rows.findIndex((r) => r.id === draft.id && r.ownerId === user.id);
    if (idx >= 0) {
      rows[idx] = { ...rows[idx], title, template: draft.template, content: draft.content, updatedAt: now };
      saveDemoResumes(rows);
      return rows[idx];
    }
    const record: ResumeRecord = {
      id: draft.id,
      ownerId: user.id,
      title,
      template: draft.template,
      content: draft.content,
      createdAt: now,
      updatedAt: now,
    };
    rows.push(record);
    saveDemoResumes(rows);
    return record;
  }

  if (exists) {
    const { data, error } = await supabase!
      .from('resumes')
      .update({ title, template: draft.template, content: draft.content })
      .eq('id', draft.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return rowToRecord(data as ResumeRow);
  }
  const { data, error } = await supabase!
    .from('resumes')
    .insert({ id: draft.id, title, template: draft.template, content: draft.content })
    .select()
    .single();
  if (error) {
    // A retry after a lost response can hit a duplicate ID: fall back to update.
    if ((error as { code?: string }).code === '23505') {
      const existing = await getResume(user, draft.id);
      if (existing) {
        return saveResume(user, draft, true);
      }
    }
    throw new Error(error.message);
  }
  return rowToRecord(data as ResumeRow);
}

export async function deleteResume(user: AppUser, id: string): Promise<void> {
  if (isDemoMode) {
    saveDemoResumes(demoResumes().filter((r) => !(r.id === id && r.ownerId === user.id)));
    return;
  }
  const { data, error } = await supabase!
    .from('resumes')
    .delete()
    .eq('id', id)
    .select('id');
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error('That resume could not be deleted.');
}
