import { Link } from 'react-router-dom';
import { useAuth } from '../app/AuthContext';
import { primaryBtn } from '../components/ui';

export default function NotFound() {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-warm px-4">
      <div className="text-center">
        <h1 className="font-display text-4xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-muted-ink">That page does not exist, or the link has changed.</p>
        <Link to={user ? '/resumes' : '/'} className={`${primaryBtn} mt-6`}>
          {user ? 'Go to My resumes' : 'Go to the home page'}
        </Link>
      </div>
    </div>
  );
}
