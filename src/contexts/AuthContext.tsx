
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const protectedRoutes = ['/profile', '/admin'];
const authRoutes = ['/auth/signin', '/auth/signup'];
const adminEmail = 'admin123@gmail.com';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = useMemo(() => user?.email === adminEmail, [user]);

  useEffect(() => {
    if (loading) return;

    const isAuthPage = authRoutes.includes(pathname);
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
    const isAdminRoute = pathname.startsWith('/admin');

    if (!user && isProtectedRoute) {
      router.push('/auth/signin');
    }

    if (user && isAuthPage) {
      router.push('/');
    }
    
    if (user && isAdminRoute && !isAdmin) {
        router.push('/');
    }

  }, [user, loading, pathname, router, isAdmin]);


  const signOutUser = async () => {
    await signOut(auth);
    router.push('/auth/signin');
  };

  const value = {
    user,
    loading,
    isAdmin,
    signOutUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
