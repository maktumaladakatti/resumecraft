import type { ResumeContent, TemplateId } from '../../lib/types';
import { visibleResume, isEmptyResume } from './viewModel';

/** HTML live preview. Mirrors the PDF templates: same content, order, and empty-section rules. */
export function ResumePreview({ content, template }: { content: ResumeContent; template: TemplateId }) {
  const v = visibleResume(content);

  if (isEmptyResume(v)) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-lg bg-paper p-8 text-center shadow-md">
        <p className="max-w-xs text-sm text-muted-ink">
          Your preview will appear here. Start with your name and contact email, then add the sections that apply to you —
          empty sections are left out automatically.
        </p>
      </div>
    );
  }

  return template === 'modern' ? <ModernPreview content={content} /> : <ClassicPreview content={content} />;
}

function ClassicPreview({ content }: { content: ResumeContent }) {
  const v = visibleResume(content);
  return (
    <article aria-label="Resume preview" className="rounded-lg bg-paper p-6 text-[13px] leading-relaxed text-neutral-900 shadow-md sm:p-8">
      <header className="border-b-2 border-aubergine pb-3 text-center">
        <h3 className="text-2xl font-bold">{v.fullName || 'Your name'}</h3>
        {v.contactLine.length > 0 && <p className="mt-1 text-neutral-600">{v.contactLine.join('  ·  ')}</p>}
      </header>

      {v.summary && (
        <section className="mt-4">
          <SectionTitle>Professional Summary</SectionTitle>
          <p>{v.summary}</p>
        </section>
      )}
      {v.experience.length > 0 && (
        <section className="mt-4">
          <SectionTitle>Work Experience</SectionTitle>
          {v.experience.map((e, i) => (
            <div key={i} className="mb-2">
              <p className="font-semibold">
                {e.role} — {e.organization}
                {e.dates && <span className="float-right font-normal text-neutral-500">{e.dates}</span>}
              </p>
              {e.description && <p>{e.description}</p>}
            </div>
          ))}
        </section>
      )}
      {v.education.length > 0 && (
        <section className="mt-4">
          <SectionTitle>Education</SectionTitle>
          {v.education.map((e, i) => (
            <p key={i} className="mb-1">
              <span className="font-semibold">{e.institution}</span> — {e.degree}
              {e.year && <span className="float-right text-neutral-500">{e.year}</span>}
            </p>
          ))}
        </section>
      )}
      {v.skills.length > 0 && (
        <section className="mt-4">
          <SectionTitle>Skills</SectionTitle>
          <p>{v.skills.join(' · ')}</p>
        </section>
      )}
      {v.projects.length > 0 && (
        <section className="mt-4">
          <SectionTitle>Projects</SectionTitle>
          {v.projects.map((p, i) => (
            <div key={i} className="mb-2">
              <p className="font-semibold">
                {p.name}
                {p.url && <span className="font-normal text-neutral-500"> — {p.url}</span>}
              </p>
              {p.description && <p>{p.description}</p>}
            </div>
          ))}
        </section>
      )}
      {v.certifications.length > 0 && (
        <section className="mt-4">
          <SectionTitle>Certifications</SectionTitle>
          {v.certifications.map((c, i) => (
            <p key={i} className="mb-1">
              <span className="font-semibold">{c.name}</span> — {c.issuer}
              {c.year && <span className="text-neutral-500"> ({c.year})</span>}
              {c.url && <span className="text-neutral-500"> — {c.url}</span>}
            </p>
          ))}
        </section>
      )}
    </article>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h4 className="mb-1.5 border-b border-divider pb-1 text-[11px] font-bold uppercase tracking-widest text-aubergine">
      {children}
    </h4>
  );
}

function ModernPreview({ content }: { content: ResumeContent }) {
  const v = visibleResume(content);
  return (
    <article aria-label="Resume preview" className="flex min-h-[420px] overflow-hidden rounded-lg bg-paper text-[13px] leading-relaxed text-neutral-900 shadow-md">
      <aside className="w-[34%] shrink-0 bg-aubergine p-5 text-warm">
        <h3 className="font-display text-xl font-bold leading-tight">{v.fullName || 'Your name'}</h3>
        {v.contactLine.length > 0 && (
          <div className="mt-3 space-y-1 text-[12px] text-warm/85">
            {v.contactLine.map((line, i) => (
              <p key={i} className="break-words">{line}</p>
            ))}
          </div>
        )}
        {v.skills.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-coral">Skills</h4>
            <ul className="space-y-1">
              {v.skills.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}
        {v.certifications.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-coral">Certifications</h4>
            {v.certifications.map((c, i) => (
              <p key={i} className="mb-2">
                <span className="font-semibold">{c.name}</span>
                <br />
                <span className="text-warm/85">
                  {c.issuer}
                  {c.year ? ` (${c.year})` : ''}
                </span>
              </p>
            ))}
          </div>
        )}
      </aside>
      <div className="flex-1 p-6">
        {v.summary && (
          <section>
            <SectionTitle>Professional Summary</SectionTitle>
            <p>{v.summary}</p>
          </section>
        )}
        {v.experience.length > 0 && (
          <section className="mt-4">
            <SectionTitle>Work Experience</SectionTitle>
            {v.experience.map((e, i) => (
              <div key={i} className="mb-2">
                <p className="font-semibold">
                  {e.role} — {e.organization}
                  {e.dates && <span className="float-right font-normal text-neutral-500">{e.dates}</span>}
                </p>
                {e.description && <p>{e.description}</p>}
              </div>
            ))}
          </section>
        )}
        {v.education.length > 0 && (
          <section className="mt-4">
            <SectionTitle>Education</SectionTitle>
            {v.education.map((e, i) => (
              <p key={i} className="mb-1">
                <span className="font-semibold">{e.institution}</span> — {e.degree}
                {e.year && <span className="float-right text-neutral-500">{e.year}</span>}
              </p>
            ))}
          </section>
        )}
        {v.projects.length > 0 && (
          <section className="mt-4">
            <SectionTitle>Projects</SectionTitle>
            {v.projects.map((p, i) => (
              <div key={i} className="mb-2">
                <p className="font-semibold">
                  {p.name}
                  {p.url && <span className="font-normal text-neutral-500"> — {p.url}</span>}
                </p>
                {p.description && <p>{p.description}</p>}
              </div>
            ))}
          </section>
        )}
      </div>
    </article>
  );
}
