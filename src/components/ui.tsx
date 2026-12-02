import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';

export const inputClass =
  'w-full min-h-[44px] rounded-lg border border-control bg-paper px-3 py-2 text-[16px] text-aubergine placeholder:text-muted-ink/70 disabled:opacity-60';
export const labelClass = 'block text-sm font-medium text-aubergine mb-1';
export const primaryBtn =
  'inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-coral px-5 py-2.5 font-semibold text-aubergine transition hover:brightness-95 disabled:opacity-60 disabled:cursor-not-allowed';
export const secondaryBtn =
  'inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border border-control bg-paper px-5 py-2.5 font-semibold text-aubergine transition hover:bg-warm disabled:opacity-60 disabled:cursor-not-allowed';
export const dangerBtn =
  'inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-error px-5 py-2.5 font-semibold text-white transition hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed';

export function StatusMessage({
  kind,
  children,
}: {
  kind: 'error' | 'success' | 'info' | 'loading';
  children: ReactNode;
}) {
  const styles = {
    error: 'bg-red-50 text-error border-error/30',
    success: 'bg-green-50 text-success border-success/30',
    info: 'bg-warm text-aubergine border-divider',
    loading: 'bg-warm text-aubergine border-divider',
  } as const;
  const Icon =
    kind === 'error' ? AlertCircle : kind === 'success' ? CheckCircle2 : kind === 'loading' ? Loader2 : Info;
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${styles[kind]}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${kind === 'loading' ? 'animate-spin' : ''}`} aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`font-display text-2xl font-extrabold tracking-tight ${light ? 'text-warm' : 'text-aubergine'}`}
      aria-label="ResumeCraft"
    >
      Resume<span className="text-coral">Craft</span>
    </span>
  );
}

/** Accessible modal dialog: labelled, with Cancel/confirm actions supplied by the caller. */
export function Dialog({
  title,
  description,
  children,
  onClose,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-aubergine/60 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-xl bg-paper p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-xl font-bold text-aubergine">{title}</h2>
        {description && <p className="mt-2 text-sm text-muted-ink">{description}</p>}
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
