import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import {
  ArrowLeft,
  ChevronDown,
  Download,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { getResume, saveResume } from '../lib/store';
import { emptyContent, newId, type ResumeContent, type TemplateId } from '../lib/types';
import { parseContent, parseSkills, validateForExport, type ExportIssue } from '../lib/schema';
import { ResumePreview } from '../features/resumes/Preview';
import { Dialog, StatusMessage, inputClass, labelClass, primaryBtn, secondaryBtn } from '../components/ui';

interface EditorForm {
  title: string;
  template: TemplateId;
  personal: ResumeContent['personal'];
  summary: string;
  education: ResumeContent['education'];
  skillsText: string;
  projects: ResumeContent['projects'];
  experience: ResumeContent['experience'];
  certifications: ResumeContent['certifications'];
}

function contentToForm(content: ResumeContent, title: string, template: TemplateId): EditorForm {
  return {
    title,
    template,
    personal: content.personal,
    summary: content.summary,
    education: content.education,
    skillsText: content.skills.join(', '),
    projects: content.projects,
    experience: content.experience,
    certifications: content.certifications,
  };
}

function formToContent(values: Partial<EditorForm>): ResumeContent {
  const base = emptyContent();
  return {
    personal: { ...base.personal, ...(values.personal ?? {}) },
    summary: values.summary ?? '',
    education: values.education ?? [],
    skills: parseSkills(values.skillsText ?? ''),
    projects: values.projects ?? [],
    experience: values.experience ?? [],
    certifications: values.certifications ?? [],
  };
}

const blankForm = (): EditorForm => contentToForm(emptyContent(), 'Untitled resume', 'classic');

/** Keeps in-progress values when the first save swaps /resumes/new for /resumes/:id. */
const draftCache = new Map<string, EditorForm>();

export default function Editor() {
  const { resumeId: routeId } = useParams();
  const isNew = !routeId;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [resumeId] = useState<string>(() => routeId ?? newId());
  const [exists, setExists] = useState<boolean>(!isNew);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'unavailable'>(isNew ? 'ready' : 'loading');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [exportIssues, setExportIssues] = useState<ExportIssue[]>([]);
  const [pdfState, setPdfState] = useState<'idle' | 'preparing' | 'error'>('idle');
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const savingRef = useRef(false);

  const form = useForm<EditorForm>({ defaultValues: isNew ? blankForm() : undefined });
  const { control, register, handleSubmit, reset, watch, getValues, formState } = form;
  const dirty = formState.isDirty;

  /* Load an existing resume (or restore the cached draft after the first-save URL swap). */
  useEffect(() => {
    if (isNew || !user) return;
    const cached = draftCache.get(resumeId);
    if (cached) {
      reset(cached);
      setExists(true);
      setLoadState('ready');
      draftCache.delete(resumeId);
      return;
    }
    let active = true;
    getResume(user, resumeId)
      .then((record) => {
        if (!active) return;
        if (!record) {
          setLoadState('unavailable');
          return;
        }
        reset(contentToForm(parseContent(record.content), record.title, record.template));
        setExists(true);
        setLoadState('ready');
      })
      .catch(() => {
        if (active) setLoadState('unavailable');
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, resumeId, isNew]);

  /* Warn before browser exit with unsaved changes. */
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  /* Warn before in-app navigation with unsaved changes. */
  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }: { currentLocation: { pathname: string }; nextLocation: { pathname: string } }) =>
        dirty && currentLocation.pathname !== nextLocation.pathname,
      [dirty],
    ),
  );

  const values = watch();
  const liveContent = formToContent(values);

  const onSave = handleSubmit(async (vals) => {
    if (!user || savingRef.current) return;
    savingRef.current = true;
    setSaveState('saving');
    setSaveError(null);
    try {
      const content = formToContent(vals);
      const record = await saveResume(
        user,
        { id: resumeId, title: vals.title, template: vals.template, content },
        exists,
      );
      const current = getValues();
      reset(current); // mark the current values as the clean baseline
      setExists(true);
      setSaveState('saved');
      if (isNew) {
        draftCache.set(record.id, current);
        navigate(`/resumes/${record.id}`, { replace: true });
      }
    } catch (err) {
      setSaveState('error');
      setSaveError(err instanceof Error ? err.message : 'Save failed. Your typing is preserved — try again.');
    } finally {
      savingRef.current = false;
    }
  });

  const onDownload = async () => {
    const content = formToContent(getValues());
    const issues = validateForExport(content);
    setExportIssues(issues);
    if (issues.length > 0) {
      setTab('edit');
      const first = issues[0];
      requestAnimationFrame(() => {
        document.getElementById(first.path === 'fullName' ? 'personal-fullName' : 'personal-email')?.focus();
      });
      return;
    }
    setPdfState('preparing');
    try {
      const { downloadResumePdf } = await import('../features/resumes/Pdf');
      await downloadResumePdf(content, getValues().template, getValues().title);
      setPdfState('idle');
    } catch {
      setPdfState('error');
    }
  };

  if (loadState === 'loading') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <StatusMessage kind="loading">Loading this resume…</StatusMessage>
      </div>
    );
  }
  if (loadState === 'unavailable') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">This resume is unavailable</h1>
        <p className="mt-2 text-muted-ink">It may have been deleted, or it belongs to a different account.</p>
        <Link to="/resumes" className={`${primaryBtn} mt-6`}>
          Back to My resumes
        </Link>
      </div>
    );
  }

  const issueFor = (field: 'fullName' | 'email') => exportIssues.find((i) => i.path === field);

  return (
    <div className="min-h-screen bg-warm">
      <header className="sticky top-0 z-40 border-b border-divider bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <Link
            to="/resumes"
            className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-aubergine"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden /> My resumes
          </Link>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span role="status" className="mr-1 text-sm">
              {saveState === 'saving' && (
                <span className="inline-flex items-center gap-1 text-muted-ink">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Saving…
                </span>
              )}
              {saveState === 'saved' && !dirty && <span className="text-success">Saved ✓</span>}
              {saveState === 'error' && <span className="text-error">Save failed</span>}
              {saveState !== 'saving' && dirty && <span className="text-muted-ink">Unsaved changes</span>}
              {saveState === 'idle' && !dirty && exists && <span className="text-success">Saved ✓</span>}
            </span>
            <button type="button" className={secondaryBtn} onClick={onSave} disabled={saveState === 'saving'}>
              <Save className="h-4 w-4" aria-hidden /> Save draft
            </button>
            <button type="button" className={primaryBtn} onClick={onDownload} disabled={pdfState === 'preparing'}>
              <Download className="h-4 w-4" aria-hidden />
              {pdfState === 'preparing' ? 'Preparing PDF…' : 'Download PDF'}
            </button>
          </div>
        </div>
        {/* Edit / Preview tabs below the tablet breakpoint */}
        <div className="mx-auto flex max-w-7xl gap-2 px-4 pb-3 sm:px-8 lg:hidden" role="tablist" aria-label="Editor view">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'edit'}
            onClick={() => setTab('edit')}
            className={`min-h-[44px] flex-1 rounded-lg font-semibold ${tab === 'edit' ? 'bg-aubergine text-warm' : 'border border-control bg-paper'}`}
          >
            Edit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => setTab('preview')}
            className={`min-h-[44px] flex-1 rounded-lg font-semibold ${tab === 'preview' ? 'bg-aubergine text-warm' : 'border border-control bg-paper'}`}
          >
            Preview
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-8 lg:grid-cols-2">
        {/* ------------------------------ Form ------------------------------ */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className={`${tab === 'preview' ? 'hidden' : ''} lg:block`}
          aria-label="Resume editor"
        >
          <div className="rounded-xl border border-divider bg-paper p-5">
            <label htmlFor="resume-title" className={labelClass}>
              Resume title (only shown on your dashboard)
            </label>
            <input id="resume-title" className={inputClass} {...register('title')} />
          </div>

          {saveState === 'error' && (
            <div className="mt-4 space-y-2">
              <StatusMessage kind="error">
                {saveError ?? 'Save failed.'} Your typed content is still here.
              </StatusMessage>
              <button type="button" className={secondaryBtn} onClick={onSave}>
                Retry save
              </button>
            </div>
          )}
          {pdfState === 'error' && (
            <div className="mt-4">
              <StatusMessage kind="error">
                The PDF could not be prepared. Your draft is unchanged — please try Download PDF again.
              </StatusMessage>
            </div>
          )}
          {exportIssues.length > 0 && (
            <div className="mt-4">
              <StatusMessage kind="error">
                Before downloading, fix: {exportIssues.map((i) => i.message).join(' ')}
              </StatusMessage>
            </div>
          )}

          <Section title="Personal information" defaultOpen>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="personal-fullName" className={labelClass}>
                  Full name *
                </label>
                <input id="personal-fullName" className={inputClass} autoComplete="name" {...register('personal.fullName')} />
                {issueFor('fullName') && (
                  <p role="alert" className="mt-1 text-sm text-error">{issueFor('fullName')!.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="personal-email" className={labelClass}>
                  Contact email *
                </label>
                <input id="personal-email" type="email" className={inputClass} autoComplete="email" {...register('personal.email')} />
                {issueFor('email') && (
                  <p role="alert" className="mt-1 text-sm text-error">{issueFor('email')!.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="personal-phone" className={labelClass}>
                  Phone (optional)
                </label>
                <input id="personal-phone" type="tel" className={inputClass} autoComplete="tel" {...register('personal.phone')} />
              </div>
              <div>
                <label htmlFor="personal-location" className={labelClass}>
                  Location (optional)
                </label>
                <input id="personal-location" className={inputClass} {...register('personal.location')} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="personal-url" className={labelClass}>
                  Portfolio or LinkedIn URL (optional)
                </label>
                <input id="personal-url" className={inputClass} {...register('personal.url')} />
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-ink">
              * Needed only to download the PDF. You can save an incomplete draft any time. This contact email is
              separate from your login email.
            </p>
          </Section>

          <Section title="Professional summary">
            <label htmlFor="summary" className={labelClass}>
              Summary
            </label>
            <textarea
              id="summary"
              rows={4}
              className={inputClass}
              placeholder="Two or three sentences about your studies, strengths, and the roles you want."
              {...register('summary')}
            />
          </Section>

          <EntrySection
            title="Education"
            control={control}
            register={register}
            name="education"
            addLabel="Add education"
            fields={[
              { key: 'institution', label: 'Institution' },
              { key: 'degree', label: 'Degree or course' },
              { key: 'year', label: 'Graduation year or expected year' },
            ]}
          />

          <Section title="Skills">
            <label htmlFor="skills" className={labelClass}>
              Skills (separate with commas)
            </label>
            <input
              id="skills"
              className={inputClass}
              placeholder="Python, React, Git, SQL basics"
              {...register('skillsText')}
            />
          </Section>

          <EntrySection
            title="Work experience"
            control={control}
            register={register}
            name="experience"
            addLabel="Add experience"
            fields={[
              { key: 'organization', label: 'Organization' },
              { key: 'role', label: 'Role' },
              { key: 'dates', label: 'Dates (e.g. Jun 2026 — Aug 2026)' },
              { key: 'description', label: 'Short description', textarea: true },
            ]}
          />

          <EntrySection
            title="Projects"
            control={control}
            register={register}
            name="projects"
            addLabel="Add project"
            fields={[
              { key: 'name', label: 'Project name' },
              { key: 'description', label: 'Short description', textarea: true },
              { key: 'url', label: 'Project URL (optional)' },
            ]}
          />

          <EntrySection
            title="Certifications"
            control={control}
            register={register}
            name="certifications"
            addLabel="Add certification"
            fields={[
              { key: 'name', label: 'Certification name' },
              { key: 'issuer', label: 'Issuer' },
              { key: 'year', label: 'Year' },
              { key: 'url', label: 'Certificate URL (optional)' },
            ]}
          />
        </form>

        {/* ---------------------------- Preview ---------------------------- */}
        <div className={`${tab === 'edit' ? 'hidden' : ''} lg:block`}>
          <div className="lg:sticky lg:top-32">
            <div className="mb-3 flex items-center gap-3">
              <label htmlFor="template-picker" className="text-sm font-medium">
                Template
              </label>
              <Controller
                control={control}
                name="template"
                render={({ field }) => (
                  <select
                    id="template-picker"
                    className="min-h-[44px] rounded-lg border border-control bg-paper px-3 py-2"
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value as TemplateId)}
                  >
                    <option value="classic">Classic — single column</option>
                    <option value="modern">Modern — skills sidebar</option>
                  </select>
                )}
              />
            </div>
            <ResumePreview content={liveContent} template={values.template ?? 'classic'} />
          </div>
        </div>
      </main>

      {blocker.state === 'blocked' && (
        <Dialog
          title="You have unsaved changes"
          description="Leaving now will discard the edits you have not saved."
          onClose={() => blocker.reset?.()}
        >
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryBtn} onClick={() => blocker.reset?.()}>
              Keep editing
            </button>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-error px-5 py-2.5 font-semibold text-white"
              onClick={() => blocker.proceed?.()}
            >
              Discard changes
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: import('react').ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="mt-4 rounded-xl border border-divider bg-paper">
      <button
        type="button"
        className="flex min-h-[48px] w-full items-center justify-between px-5 py-3 text-left"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="font-display text-lg font-bold">{title}</span>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && <div className="border-t border-divider px-5 py-4">{children}</div>}
    </section>
  );
}

interface EntryField {
  key: string;
  label: string;
  textarea?: boolean;
}

function EntrySection({
  title,
  control,
  register,
  name,
  addLabel,
  fields,
}: {
  title: string;
  control: ReturnType<typeof useForm<EditorForm>>['control'];
  register: ReturnType<typeof useForm<EditorForm>>['register'];
  name: 'education' | 'projects' | 'experience' | 'certifications';
  addLabel: string;
  fields: EntryField[];
}) {
  const { fields: entries, append, remove } = useFieldArray({ control, name });
  const blank = Object.fromEntries(fields.map((f) => [f.key, ''])) as never;
  const reg = register as (path: string) => object;

  return (
    <Section title={title}>
      <div className="space-y-4">
        {entries.length === 0 && (
          <p className="text-sm text-muted-ink">No entries yet. Leave this section empty if it does not apply to you — it will not appear on your resume.</p>
        )}
        {entries.map((entry, index) => (
          <fieldset key={entry.id} className="rounded-lg border border-divider p-4">
            <legend className="px-1 text-sm font-semibold">
              {title} {index + 1}
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => {
                const id = `${name}-${index}-${f.key}`;
                const path = `${name}.${index}.${f.key}` as never;
                return (
                  <div key={f.key} className={f.textarea ? 'sm:col-span-2' : ''}>
                    <label htmlFor={id} className={labelClass}>
                      {f.label}
                    </label>
                    {f.textarea ? (
                      <textarea id={id} rows={3} className={inputClass} {...reg(path)} />
                    ) : (
                      <input id={id} className={inputClass} {...reg(path)} />
                    )}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => remove(index)}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-error/50 px-3 py-2 text-sm font-semibold text-error"
              aria-label={`Remove ${title.toLowerCase()} entry ${index + 1}`}
            >
              <Trash2 className="h-4 w-4" aria-hidden /> Remove entry
            </button>
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => append(blank)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control px-4 py-2 font-semibold"
        >
          <Plus className="h-4 w-4" aria-hidden /> {addLabel}
        </button>
      </div>
    </Section>
  );
}
