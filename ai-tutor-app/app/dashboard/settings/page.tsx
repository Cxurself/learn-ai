"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ChevronLeft, Sliders, Sun, Moon, Laptop, MessageSquare } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [aiTone, setAiTone] = useState('friendly');
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'users', user.uid)).then((snap) => {
      if (snap.exists() && snap.data().settings?.aiTone) {
        setAiTone(snap.data().settings.aiTone);
      }
    });
  }, [user]);

  const saveAiTone = async (tone: string) => {
    setAiTone(tone);
    if (user) {
      await updateDoc(doc(db, 'users', user.uid), { 'settings.aiTone': tone });
    }
  };

  if (!mounted) return null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <div className="max-w-2xl mx-auto">
          
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 mb-8 text-slate-500 hover:text-indigo-500 transition-colors font-medium">
            <ChevronLeft className="w-5 h-5" /> Назад в кабинет
          </button>

          <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Sliders className="text-indigo-500" /> Настройки системы
          </h1>

          {/* Настройка темы приложения */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border dark:border-slate-800/60 shadow-sm mb-6">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">Тема оформления</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'light', name: 'Светлая', icon: <Sun className="w-4 h-4" /> },
                { id: 'dark', name: 'Темная', icon: <Moon className="w-4 h-4" /> },
                { id: 'system', name: 'Системная', icon: <Laptop className="w-4 h-4" /> }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`p-3 rounded-xl border font-medium flex items-center justify-center gap-2 transition-all ${
                    theme === t.id 
                      ? 'bg-indigo-600 text-white border-transparent' 
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-indigo-500'
                  }`}
                >
                  {t.icon} <span className="text-sm">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Настройка тональности ИИ */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border dark:border-slate-800/60 shadow-sm">
            <h2 className="font-bold text-lg mb-2 flex items-center gap-2">Характер ИИ-Репетитора</h2>
            <p className="text-slate-400 text-xs mb-4">Адаптирует манеру объяснения под выбранный стиль</p>
            <div className="space-y-3">
              {[
                { id: 'friendly', title: 'Дружелюбный помощник', desc: 'Объясняет простым языком, подбадривает при ошибках' },
                { id: 'strict', title: 'Строгий преподаватель', desc: 'Максимум академичности, четкие алгоритмы, упор на формулы' }
              ].map((toneItem) => (
                <button
                  key={toneItem.id}
                  onClick={() => saveAiTone(toneItem.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-all flex flex-col ${
                    aiTone === toneItem.id 
                      ? 'border-indigo-600 bg-indigo-50/30 dark:bg-indigo-500/5' 
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700'
                  }`}
                >
                  <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400">{toneItem.title}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">{toneItem.desc}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </ProtectedRoute>
  );
}