import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { MailCheck } from 'lucide-react';
import { signIn, signUp } from '../lib/store';
import { useAuth } from '../app/AuthContext';
import { Wordmark, StatusMessage, inputClass, labelClass, primaryBtn } from '../components/ui';

interface AuthFormValues {
  email: string;
  password: string;
}

/** Shared login / registration screen (design system: one shared auth layout). */
export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({ mode: 'onSubmit' });

  useEffect(() => {
    if (!loading && user) navigate('/resumes', { replace: true });
  }, [user, loading, navigate]);

  const onSubmit = async (values: AuthFormValues) => {
    setServerError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        const outcome = await signUp(values.email.trim(), values.password);
        if (outcome.kind === 'confirm-email') {
          setCheckEmail(values.email.trim());
          return;
        }
        navigate('/resumes', { replace: true });
      } else {
        await signIn(values.email.trim(), values.password);
        navigate('/resumes', { replace: true });
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-aubergine px-4 py-10 on-dark">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" aria-label="Back to ResumeCraft home">
            <Wordmark light />
          </Link>
        </div>
        <div className="rounded-2xl bg-paper p-6 shadow-xl sm:p-8">
          {checkEmail ? (
            <div className="text-center">
              <MailCheck className="mx-auto h-10 w-10 text-success" aria-hidden />
              <h1 className="mt-3 font-display text-2xl font-bold">Check your email</h1>
              <p className="mt-2 text-sm text-muted-ink">
                We sent a confirmation link to <strong className="text-aubergine">{checkEmail}</strong>. Open it to
                finish creating your account, then log in.
              </p>
              <Link to="/login" className={`${primaryBtn} mt-6 w-full`}>
                Go to log in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
              <p className="mt-1 text-sm text-muted-ink">
                {isRegister
                  ? 'Sign up to build and save your resumes.'
                  : 'Log in to see your private resumes.'}
              </p>
              <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className={inputClass}
                    aria-invalid={!!errors.email}
                    {...register('email', {
                      required: 'Enter your email address.',
                      pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' },
                    })}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-sm text-error">
                      {errors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    className={inputClass}
                    aria-invalid={!!errors.password}
                    {...register('password', {
                      required: 'Enter your password.',
                      minLength: isRegister
                        ? { value: 6, message: 'Use at least 6 characters.' }
                        : undefined,
                    })}
                  />
                  {errors.password && (
                    <p role="alert" className="mt-1 text-sm text-error">
                      {errors.password.message}
                    </p>
                  )}
                </div>
                {serverError && <StatusMessage kind="error">{serverError}</StatusMessage>}
                <button type="submit" className={`${primaryBtn} w-full`} disabled={submitting}>
                  {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
                </button>
              </form>
              <p className="mt-5 text-center text-sm text-muted-ink">
                {isRegister ? (
                  <>
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-aubergine underline">
                      Log in
                    </Link>
                  </>
                ) : (
                  <>
                    New to ResumeCraft?{' '}
                    <Link to="/register" className="font-semibold text-aubergine underline">
                      Create an account
                    </Link>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
