import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AuthProvider, useAuth } from './app/AuthContext';
import Landing from './pages/Landing';
import AuthPage from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import NotFound from './pages/NotFound';
import { StatusMessage } from './components/ui';

function PrivateRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <StatusMessage kind="loading">Restoring your session…</StatusMessage>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/*
 * A data router (createBrowserRouter) is required: the Editor uses
 * useBlocker for its unsaved-changes warning, and useBlocker throws
 * outside a data router — which previously crashed the Editor to a
 * blank page on /resumes/new and /resumes/:resumeId.
 */
const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/login', element: <AuthPage mode="login" /> },
  { path: '/register', element: <AuthPage mode="register" /> },
  {
    path: '/resumes',
    element: (
      <PrivateRoute>
        <Dashboard />
      </PrivateRoute>
    ),
  },
  {
    path: '/resumes/new',
    element: (
      <PrivateRoute>
        <Editor />
      </PrivateRoute>
    ),
  },
  {
    path: '/resumes/:resumeId',
    element: (
      <PrivateRoute>
        <Editor />
      </PrivateRoute>
    ),
  },
  { path: '*', element: <NotFound /> },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
