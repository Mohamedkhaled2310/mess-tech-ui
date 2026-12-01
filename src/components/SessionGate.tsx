'use client';
import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/useAuthStore';

export function SessionGate({ children, staff = false }: { children: ReactNode; staff?: boolean }) {
  const { user, isLoading, isAuthenticated } = useAuthStore();
  const path = usePathname(), router = useRouter();
  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace(`/auth/login?redirect=${encodeURIComponent(path)}`);
  }, [isLoading, isAuthenticated, path, router]);
  if (isLoading || !isAuthenticated) return <p role="status" className="p-8">جار التحقق من الحساب…</p>;
  if (staff && !['Admin', 'Sales', 'Content', 'Accounting'].includes(user?.role || '')) return <p role="alert" className="p-8">غير مصرح بالدخول</p>;
  return children;
}
