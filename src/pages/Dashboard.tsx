import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FilePlus2, LogOut, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { deleteResume, listResumes } from '../lib/store';
import type { ResumeMeta } from '../lib/types';
import { Dialog, StatusMessage, Wordmark, dangerBtn, primaryBtn, secondaryBtn } from '../components/ui';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<ResumeMeta[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ResumeMeta | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoadError(null);
    setResumes(null);
    try {
      setResumes(await listResumes(user));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load your resumes.');
      setResumes([]);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!user || !pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteResume(user, pendingDelete.id);
      setResumes((prev) => (prev ?? []).filter((r) => r.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Delete failed. Your resume is unchanged — try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm">
      <header className="border-b border-divider bg-paper">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-8">
          <Wordmark />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-ink sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/login', { replace: true });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control px-4 py-2 font-semibold"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold">My resumes</h1>
          <Link to="/resumes/new" className={primaryBtn}>
            <FilePlus2 className="h-5 w-5" aria-hidden /> New resume
          </Link>
        </div>

        <div className="mt-6">
          {resumes === null && !loadError && <StatusMessage kind="loading">Loading your resumes…</StatusMessage>}
          {loadError && (
            <div className="space-y-3">
              <StatusMessage kind="error">We could not load your resumes: {loadError}</StatusMessage>
              <button type="button" className={secondaryBtn} onClick={load}>
                Try again
              </button>
            </div>
          )}
          {resumes !== null && !loadError && resumes.length === 0 && (
            <div className="rounded-xl border border-divider bg-paper p-8 text-center">
              <h2 className="font-display text-xl font-bold">No resumes yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-ink">
                Create your first resume for an internship or job application. You can keep a different version for
                each role.
              </p>
              <Link to="/resumes/new" className={`${primaryBtn} mt-5`}>
                <FilePlus2 className="h-5 w-5" aria-hidden /> New resume
              </Link>
            </div>
          )}
          {resumes !== null && resumes.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {resumes.map((r) => (
                <li key={r.id} className="rounded-xl border border-divider bg-paper p-5 shadow-sm">
                  <h2 className="truncate font-display text-lg font-bold" title={r.title}>
                    {r.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-ink">
                    Updated {formatDate(r.updatedAt)} · {r.template === 'modern' ? 'Modern' : 'Classic'} template
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Link to={`/resumes/${r.id}`} className={`${primaryBtn} flex-1`}>
                      <Pencil className="h-4 w-4" aria-hidden /> Edit
                    </Link>
                    <button
                      type="button"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-error/50 px-4 py-2 font-semibold text-error"
                      onClick={() => {
                        setDeleteError(null);
                        setPendingDelete(r);
                      }}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden /> Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {pendingDelete && (
        <Dialog
          title="Delete this resume?"
          description={`“${pendingDelete.title}” will be permanently deleted. This cannot be undone.`}
          onClose={() => !deleting && setPendingDelete(null)}
        >
          {deleteError && (
            <div className="mb-4">
              <StatusMessage kind="error">{deleteError}</StatusMessage>
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryBtn} onClick={() => setPendingDelete(null)} disabled={deleting}>
              Cancel
            </button>
            <button type="button" className={dangerBtn} onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete resume'}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
