"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Если загрузка Firebase завершена и пользователя нет — жестко кидаем на вход
    if (!loading && !user) {
      router.replace('/auth');
    }
  }, [user, loading, router]);

  // Пока грузится Firebase ИЛИ если пользователя нет (в процессе редиректа),
  // показываем спиннер и НЕ рендерим саму страницу дашборда.
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  // Если проверки пройдены, показываем защищенный контент
  return <>{children}</>;
}