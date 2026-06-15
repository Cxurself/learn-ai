"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { LogOut, ChevronLeft, UserCircle, GraduationCap } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function AccountPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [grade, setGrade] = useState<number>(10);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'users', user.uid)).then((snap) => {
      if (snap.exists() && snap.data().grade) {
        setGrade(Number(snap.data().grade));
      }
    });
  }, [user]);

  const saveGrade = async (selectedGrade: number) => {
    setGrade(selectedGrade);
    if (user) {
      await updateDoc(doc(db, 'users', user.uid), { grade: selectedGrade });
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/auth');
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <div className="max-w-3xl mx-auto">
          
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 mb-8 text-slate-500 hover:text-indigo-500 transition-colors font-medium">
            <ChevronLeft className="w-5 h-5" /> Назад в кабинет
          </button>
          
          <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <UserCircle className="text-indigo-500" /> Личный кабинет
          </h1>
          
          {/* Блок профиля */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
             <div className="flex items-center gap-4">
               <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl">
                 <GraduationCap className="w-10 h-10 text-indigo-500" />
               </div>
               <div>
                 <p className="font-bold text-lg">{user?.email || 'Загрузка...'}</p>
                 <p className="text-slate-400 text-sm">Профиль ученика</p>
               </div>
             </div>
             <button onClick={handleLogout} className="flex items-center gap-2 px-5 py-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors dark:bg-rose-500/10 dark:hover:bg-rose-500/20 font-medium w-full sm:w-auto justify-center">
               <LogOut className="w-5 h-5" /> Выйти
             </button>
          </div>

          {/* Выбор класса обучения с 5 по 11 */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h2 className="font-bold text-lg mb-2">Класс обучения</h2>
            <p className="text-slate-400 text-xs mb-4">ИИ адаптирует сложность задач и темы под стандарты выбранного класса</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
              {[5, 6, 7, 8, 9, 10, 11].map((g) => (
                <button
                  key={g}
                  onClick={() => saveGrade(g)}
                  className={`p-3 rounded-xl border font-bold text-center transition-all ${
                    grade === g 
                      ? 'bg-indigo-600 text-white border-transparent shadow-md shadow-indigo-500/10' 
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-indigo-500'
                  }`}
                >
                  {g} кл
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </ProtectedRoute>
  );
}