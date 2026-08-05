import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ role, children }: { role: 'admin' | 'cliente'; children: ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (!session || session.role !== role) return <Navigate to="/login" replace />;

  return <>{children}</>;
}
