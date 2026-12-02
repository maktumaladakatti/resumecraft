import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getCurrentUser, onAuthChange, signOut as storeSignOut, type AppUser } from '../lib/store';
import { supabase, isDemoMode } from '../lib/supabase';

interface AuthState {
  user: AppUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({ user: null, loading: true, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((u) => {
        if (active) {
          setUser(u);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const unsubscribe = onAuthChange((u) => setUser(u));

    let supabaseUnsub: (() => void) | undefined;
    if (!isDemoMode && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        const u = session?.user;
        setUser(u ? { id: u.id, email: u.email ?? '' } : null);
        setLoading(false);
      });
      supabaseUnsub = () => data.subscription.unsubscribe();
    }
    return () => {
      active = false;
      unsubscribe();
      supabaseUnsub?.();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signOut: storeSignOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
