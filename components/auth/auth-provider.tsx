'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {
  getCurrentUser,
  fetchTeacherProfile,
  signOut as signOutHelper,
  type AuthUser,
  type TeacherProfile,
} from '@/lib/auth';

export type AuthState = {
  user: AuthUser | null;
  profile: TeacherProfile | null;
  isLoading: boolean;
  isVerified: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  profile: null,
  isLoading: true,
  isVerified: false,
  signOut: async () => {},
  refreshSession: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      const { data } = await getCurrentUser();

      if (data?.user) {
        setUser(data.user);
        const teacherResult = await fetchTeacherProfile(data.user.id);
        setProfile(teacherResult.data);
      }

      setIsLoading(false);
    }

    loadSession();
  }, []);

  const isVerified = user?.emailVerified === true;

  const handleSignOut = useCallback(async () => {
    await signOutHelper();
    setUser(null);
    setProfile(null);
  }, []);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    const { data } = await getCurrentUser();

    if (data?.user) {
      setUser(data.user);
      const teacherResult = await fetchTeacherProfile(data.user.id);
      setProfile(teacherResult.data);
    } else {
      setUser(null);
      setProfile(null);
    }

    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, isLoading, isVerified, signOut: handleSignOut, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}
