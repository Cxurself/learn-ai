"use client";

import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { ChevronLeft, Layers, BrainCircuit } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function FlashcardsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [cards, setCards] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid, 'data', 'flashcards'), (snap) => {
      if (snap.exists()) {
        setCards(snap.data().cards || []);
      }
    });
    return unsub;
  }, [user]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <div className="max-w-4xl mx-auto">
          
          {/* Кнопка Назад */}
          <button 
            onClick={() => router.push('/dashboard')} 
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-500 mb-8 font-medium transition-colors"
          >
            <ChevronLeft className="w-5 h-5" /> Назад в кабинет
          </button>

          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-teal-100 dark:bg-teal-500/20 rounded-2xl">
              <Layers className="w-8 h-8 text-teal-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Твои карточки</h1>
              <p className="text-slate-500 dark:text-slate-400">Интервальное повторение терминов</p>
            </div>
          </div>

          {cards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cards.map((c, i) => (
                <div key={i} className="group perspective-1000">
                  <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm hover:border-teal-500 dark:hover:border-teal-500 transition-all cursor-pointer">
                    <p className="font-bold text-lg text-teal-600 dark:text-teal-400 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                      {c.front}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {c.back}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <BrainCircuit className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">У тебя пока нет карточек</h3>
              <p className="text-slate-500 max-w-sm mx-auto">
                Зайди в ИИ-Репетитор, пообщайся с ним на любую тему, а затем нажми кнопку «Сделать карточки» в правом верхнем углу.
              </p>
              <button 
                onClick={() => router.push('/chat')}
                className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors"
              >
                Перейти в чат
              </button>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}