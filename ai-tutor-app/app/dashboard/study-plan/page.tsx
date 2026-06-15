"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Star, Zap, ChevronLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function StudyPlanPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [plan, setPlan] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ xp: 0, level: 1 });

  useEffect(() => {
    if (!user) return;
    const fetchUserStats = async () => {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setStats({ xp: data.xp || 0, level: Math.floor((data.xp || 0) / 100) + 1 });
        if (data.currentPlan) setPlan(data.currentPlan);
      }
    };
    fetchUserStats();
  }, [user]);

  const generatePlan = async () => {
    setLoading(true);
    try {
      const userDoc = await getDoc(doc(db, 'users', user!.uid));
      const grade = userDoc.data()?.grade || 10;

      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade })
      });
      const data = await res.json();
      
      if (data.plan) {
        setPlan(data.plan);
        await setDoc(doc(db, 'users', user!.uid), { currentPlan: data.plan }, { merge: true });
      }
    } catch (err) {
      alert("Ошибка при создании плана. Попробуй еще раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <div className="max-w-4xl mx-auto">
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 text-slate-500 hover:text-indigo-500 mb-8 font-medium transition-colors">
            <ChevronLeft className="w-5 h-5" /> В кабинет
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-amber-100 dark:bg-amber-500/20 rounded-2xl">
                  <Star className="text-amber-500 w-8 h-8" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm font-bold uppercase">Твой уровень</p>
                  <p className="text-3xl font-black">{stats.level} LVL</p>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4">
              <div className="p-4 bg-indigo-100 dark:bg-indigo-500/20 rounded-2xl">
                <Zap className="text-indigo-500 w-8 h-8" />
              </div>
              <div>
                <p className="text-slate-400 text-sm font-bold uppercase">Всего опыта</p>
                <p className="text-3xl font-black">{stats.xp} XP</p>
              </div>
            </motion.div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <h2 className="text-3xl font-bold flex items-center gap-3">
                <Calendar className="text-indigo-600 w-8 h-8" /> Учебный план
              </h2>
              <button onClick={generatePlan} disabled={loading} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Сгенерировать ИИ-план'}
              </button>
            </div>

            <div className="space-y-4">
              {plan.length > 0 ? plan.map((item, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-bold text-indigo-600 min-w-[140px] text-center border dark:border-slate-700/50">
                    {item.day}
                  </div>
                  <div className="flex-1 w-full">
                    <h3 className="font-bold text-lg mb-1">{item.task}</h3>
                    <p className="text-slate-500 text-sm">{item.description}</p>
                  </div>
                  <button className="text-slate-200 dark:text-slate-700 hover:text-emerald-500 p-2 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors">
                    <CheckCircle2 className="w-8 h-8" />
                  </button>
                </motion.div>
              )) : (
                <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <p className="text-slate-500">Нажми на кнопку выше, чтобы составить расписание.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}