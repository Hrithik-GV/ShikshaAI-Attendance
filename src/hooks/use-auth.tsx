
"use client";

import { useState, useEffect, createContext, useContext, ReactNode, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

// This is a mock User type.
type User = {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
};

const defaultDemoUser: User = {
  uid: '12345',
  email: 'teacher@example.com',
  displayName: 'Demo Teacher',
  photoURL: 'https://i.pravatar.cc/150?u=teacher@example.com',
};

type Role = "teacher" | "admin";

interface AuthContextType {
  user: User | null;
  role: Role;
  loading: boolean;
  signInAsDemoUser: () => void;
  registerAndSignIn: (name: string) => void;
  logout: () => void;
  setRole: (role: Role) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>('teacher');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const session = localStorage.getItem('user-session');
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch {
        setUser(defaultDemoUser);
      }
    }
    setLoading(false);
  }, []);

  const signIn = (userData: User) => {
    setLoading(true);
    localStorage.setItem('user-session', JSON.stringify(userData));
    setUser(userData);
    router.push('/dashboard');
    setLoading(false);
  }

  const signInAsDemoUser = () => {
    signIn(defaultDemoUser);
  };
  
  const registerAndSignIn = (name: string) => {
    const newUser: User = {
      uid: new Date().getTime().toString(),
      displayName: name,
      email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
      photoURL: `https://i.pravatar.cc/150?u=${name}`
    }
    signIn(newUser);
  }


  const logout = () => {
    localStorage.removeItem('user-session');
    setUser(null);
    router.push('/');
  };

  const value = useMemo(() => ({
    user,
    role,
    loading,
    signInAsDemoUser,
    registerAndSignIn,
    logout,
    setRole
  }), [user, role, loading]);

  if (loading) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// A component to protect routes
export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
    const { user, loading } = useAuth();
    const router = useRouter();
  
    useEffect(() => {
      if (!loading && !user) {
        router.push('/');
      }
    }, [user, loading, router]);
  
    if (loading || !user) {
      return (
        <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }
  
    return <>{children}</>;
};
