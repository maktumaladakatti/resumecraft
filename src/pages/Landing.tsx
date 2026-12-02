import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, LogIn } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { Wordmark } from '../components/ui';
import { ResumePreview } from '../features/resumes/Preview';
import { sampleContent } from '../features/resumes/sample';
import { isDemoMode } from '../lib/supabase';

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const createTarget = user ? '/resumes/new' : '/register';

  return (
    <div className="min-h-screen bg-aubergine text-warm on-dark">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Wordmark light />
        <nav className="flex items-center gap-3">
          {user ? (
            <Link
              to="/resumes"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-coral px-4 py-2 font-semibold text-aubergine"
            >
              My resumes <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-warm/40 px-4 py-2 font-semibold text-warm"
              >
                <LogIn className="h-4 w-4" aria-hidden /> Log in
              </Link>
              <Link
                to="/register"
                className="hidden min-h-[44px] items-center rounded-lg bg-coral px-4 py-2 font-semibold text-aubergine sm:inline-flex"
              >
                Create a resume
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-6 sm:px-8 lg:grid-cols-2 lg:pt-12">
        <div>
          <h1 className="font-display text-[42px] font-extrabold leading-[1.05] sm:text-6xl lg:text-[72px]">
            A resume that sounds like <span className="text-coral">you</span> — built in one sitting.
          </h1>
          <p className="mt-5 max-w-md text-lg text-warm/85">
            ResumeCraft turns your coursework, skills, and projects into a clean, professional resume. Fill in guided
            sections, watch the preview update as you type, and download a ready-to-send PDF.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(createTarget)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-coral px-6 py-3 text-lg font-semibold text-aubergine"
            >
              Create a resume <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
            <a
              href="#sample"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('sample')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-warm/40 px-6 py-3 text-lg font-semibold text-warm"
            >
              <Eye className="h-5 w-5" aria-hidden /> See a sample
            </a>
          </div>
          <ul className="mt-8 space-y-2 text-warm/80">
            <li>✓ Private by design — only you can see your resumes</li>
            <li>✓ Two templates, live preview, one-click PDF</li>
            <li>✓ Made for students and freshers, no design skills needed</li>
          </ul>
          {isDemoMode && (
            <p className="mt-6 max-w-md rounded-lg border border-warm/25 bg-white/5 px-3 py-2 text-sm text-warm/75">
              Demo mode: this copy stores accounts and resumes in your browser only, until Supabase keys are added
              (see the project README).
            </p>
          )}
        </div>

        <div id="sample" className="rounded-2xl bg-coral p-4 shadow-2xl sm:p-6">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-aubergine/70">
            Sample resume — fictional student
          </p>
          <ResumePreview content={sampleContent} template="classic" />
        </div>
      </main>
    </div>
  );
}
