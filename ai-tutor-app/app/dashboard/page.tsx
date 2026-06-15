"use client";

import { useEffect, useState } from 'react';
import { motion, Variants, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, UserCircle, Brain, TrendingUp, Layers, Activity, Settings, 
  Flame, Trophy, Target, Clock, PlayCircle, CheckCircle2, CircleDashed, 
  Award, Map, AlertCircle, ChevronRight, ChevronDown, ChevronUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const SUBJECTS = [
  { id: 'math', name: 'Математика', color: 'bg-blue-500', icon: '📐' },
  { id: 'russian', name: 'Русский язык', color: 'bg-amber-500', icon: '📝' },
  { id: 'literature', name: 'Литература', color: 'bg-orange-400', icon: '📚' },
  { id: 'english', name: 'Иностранный язык', color: 'bg-cyan-500', icon: '🌍' },
  { id: 'physics', name: 'Физика', color: 'bg-purple-500', icon: '⚡' },
  { id: 'informatics', name: 'Информатика', color: 'bg-teal-500', icon: '💻' },
  { id: 'chemistry', name: 'Химия', color: 'bg-rose-500', icon: '🧪' },
  { id: 'biology', name: 'Биология', color: 'bg-emerald-500', icon: '🧬' },
  { id: 'history', name: 'История', color: 'bg-yellow-600', icon: '🏛️' },
  { id: 'social', name: 'Обществознание', color: 'bg-pink-500', icon: '⚖️' },
  { id: 'geography', name: 'География', color: 'bg-sky-500', icon: '🗺️' },
  { id: 'nature', name: 'Окружающий мир', color: 'bg-lime-500', icon: '🌱' },
  { id: 'art', name: 'ИЗО и Музыка', color: 'bg-fuchsia-500', icon: '🎨' },
  { id: 'tech', name: 'Технология', color: 'bg-stone-500', icon: '🛠️' },
  { id: 'pe', name: 'Физкультура', color: 'bg-red-500', icon: '⚽' },
  { id: 'obzr', name: 'ОБЗР', color: 'bg-slate-700', icon: '🛡️' },
];

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [userData, setUserData] = useState<any>(null);
  const [activeSubject, setActiveSubject] = useState('math');
  const [flashcardsCount, setFlashcardsCount] = useState(0);
  const [isSubjectsExpanded, setIsSubjectsExpanded] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserData(data);
        if (data.selectedSubject) setActiveSubject(data.selectedSubject);
      }

      const cardsDoc = await getDoc(doc(db, 'users', user.uid, 'data', 'flashcards'));
      if (cardsDoc.exists() && cardsDoc.data().cards) {
        setFlashcardsCount(cardsDoc.data().cards.length);
      }
    };
    fetchData();
  }, [user]);

  const selectSubject = async (subjectId: string) => {
    setActiveSubject(subjectId);
    if (user) await updateDoc(doc(db, 'users', user.uid), { selectedSubject: subjectId });
  };

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const grade = userData?.grade || 10;
  const xp = userData?.xp || 0;
  const currentLevel = Math.floor(xp / 1000) + 1;
  const nextLevelXp = currentLevel * 1000;
  const streak = userData?.streak || 0;
  
  const solvedTasks = userData?.stats?.solved || 0;
  const averageScore = userData?.stats?.averageScore || 0;
  const learningHours = userData?.stats?.hours || 0;
  
  const weakTopics = userData?.stats?.weakTopics || ['Начни решать задачи, чтобы ИИ выявил твои слабые места'];
  const achievements = userData?.achievements || [];
  const heatmap = userData?.heatmap || Array.from({ length: 28 }).fill(0);

  const subjectsWithProgress = SUBJECTS.map(sub => {
    const progress = userData?.subjectProgress?.[sub.id] || 0;
    let status = 'warning';
    if (progress >= 70) status = 'good';
    else if (progress <= 40) status = 'danger';
    return { ...sub, progress, status };
  });

  const activeSubjectData = subjectsWithProgress.find(s => s.id === activeSubject);
  const activeSubjectProgress = activeSubjectData?.progress || 0;
  const forecastProgress = Math.min(100, activeSubjectProgress + 15);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 p-4 md:p-8 transition-colors duration-300 pb-24">
        
        <motion.header initial="hidden" animate="visible" variants={fadeUp} className="mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-teal-500">
              С возвращением!
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Школьная программа • {grade} класс</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 rounded-2xl shadow-sm">
              <Flame className={`w-5 h-5 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-400'}`} />
              <div className="text-sm">
                <span className={`font-bold ${streak > 0 ? 'text-orange-700 dark:text-orange-400' : 'text-slate-500'}`}>{streak} дней</span>
                <span className="text-slate-500/70 ml-1 hidden sm:inline">серия</span>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm min-w-[150px]">
              <Trophy className="w-5 h-5 text-amber-500" />
              <div className="flex flex-col w-full">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>{xp} XP</span>
                  <span className="text-slate-400">{nextLevelXp} XP</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full transition-all duration-1000" style={{ width: `${(xp / nextLevelXp) * 100}%` }} />
                </div>
              </div>
            </div>

            <button onClick={() => router.push('/dashboard/settings')} className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors">
               <Settings className="w-5 h-5 text-slate-500" />
            </button>
            <button onClick={() => router.push('/dashboard/account')} className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors">
               <UserCircle className="w-5 h-5 text-indigo-500" />
            </button>
          </div>
        </motion.header>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-3xl p-1 shadow-xl shadow-indigo-600/20">
            <div className="bg-white dark:bg-[#0f172a] rounded-[22px] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              
              <div className="flex items-center gap-5 z-10">
                <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-500/20 rounded-2xl flex items-center justify-center shrink-0">
                  <PlayCircle className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">Продолжить занятие</p>
                  <h2 className="text-xl md:text-2xl font-bold">{activeSubjectData?.icon} {activeSubjectData?.name || 'Предмет не выбран'}</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> ИИ-Репетитор готов к разбору новых тем
                  </p>
                </div>
              </div>
              
              <button onClick={() => router.push('/chat')} className="w-full md:w-auto px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-md z-10 flex items-center justify-center gap-2">
                Ворваться <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Средний балл', value: averageScore > 0 ? averageScore.toFixed(1) : '-', icon: <Target className="text-emerald-500"/>, bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
            { label: 'Решено задач', value: solvedTasks, icon: <BookOpen className="text-blue-500"/>, bg: 'bg-blue-50 dark:bg-blue-500/10' },
            { label: 'Часов обучения', value: `${learningHours} ч`, icon: <Clock className="text-amber-500"/>, bg: 'bg-amber-50 dark:bg-amber-500/10' },
            { label: 'Выучено терминов', value: flashcardsCount, icon: <Layers className="text-purple-500"/>, bg: 'bg-purple-50 dark:bg-purple-500/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg}`}>{stat.icon}</div>
              <div>
                <p className="text-2xl font-black">{stat.value}</p>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Map className="w-5 h-5 text-indigo-500" /> Предмет обучения
                </h2>
                <button 
                  onClick={() => setIsSubjectsExpanded(!isSubjectsExpanded)}
                  className="flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 rounded-xl transition-all"
                >
                  {isSubjectsExpanded ? (
                    <>Свернуть <ChevronUp className="w-4 h-4"/></>
                  ) : (
                    <>Все предметы <ChevronDown className="w-4 h-4"/></>
                  )}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {isSubjectsExpanded ? (
                  <motion.div 
                    key="expanded-grid" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2"
                  >
                    {subjectsWithProgress.map((sub) => (
                      <button key={sub.id} onClick={() => selectSubject(sub.id)} className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden ${activeSubject === sub.id ? 'bg-slate-50 dark:bg-slate-800/50 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300'}`}>
                        <div className="flex justify-between items-start mb-3">
                          <span className="font-bold text-sm flex items-center gap-1.5">{sub.icon} {sub.name}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${sub.progress === 0 ? 'bg-transparent' : sub.status === 'danger' ? 'bg-rose-500' : sub.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${sub.progress}%` }} />
                        </div>
                      </button>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div key="collapsed-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-2">
                    {activeSubjectData && (
                      <div className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">{activeSubjectData.icon} {activeSubjectData.name}</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${activeSubjectData.progress === 0 ? 'text-slate-400 bg-slate-100 dark:bg-slate-800' : activeSubjectData.status === 'danger' ? 'text-rose-500 bg-rose-50 dark:bg-rose-500/10' : activeSubjectData.status === 'warning' ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' : 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'}`}>
                              {activeSubjectData.progress === 0 ? 'Нет данных' : activeSubjectData.status === 'danger' ? 'Требует внимания' : activeSubjectData.status === 'warning' ? 'Нужно повторить' : 'Отличный уровень'}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden max-w-md">
                            <div className={`h-full rounded-full ${activeSubjectData.status === 'danger' ? 'bg-rose-500' : activeSubjectData.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${activeSubjectData.progress}%` }} />
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs text-slate-400 font-medium">Общий прогресс</p>
                          <p className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">{activeSubjectData.progress}%</p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            <section className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 md:p-8 rounded-3xl border border-indigo-100 dark:border-indigo-800/50">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-indigo-500 text-white rounded-2xl shrink-0 shadow-lg shadow-indigo-500/30">
                  <Brain className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Анализ ИИ: Зоны роста</h3>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">На основе твоих ответов в чате и решенных задач, нейросеть выявила пробелы:</p>
                  <div className="flex flex-wrap gap-2">
                    {weakTopics.map((topic: string, i: number) => (
                      <span key={i} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium flex items-center gap-2 hover:border-indigo-500 transition-colors">
                        <CircleDashed className="w-4 h-4 text-rose-500" /> {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Award className="w-5 h-5 text-amber-500" /> Твои достижения</h2>
              {achievements.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {achievements.map((badge: any, i: number) => (
                    <div key={i} className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-amber-100 dark:bg-amber-500/20">{badge.icon || '🏆'}</div>
                      <div>
                        <p className="font-bold text-sm">{badge.title}</p>
                        <p className="text-xs text-slate-500">{badge.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center text-slate-400 text-sm font-medium">
                  Выполни первые задания, чтобы разблокировать редкие награды!
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="bg-slate-900 dark:bg-[#1e293b] text-white p-8 rounded-3xl relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none"><TrendingUp className="w-32 h-32" /></div>
              <h3 className="text-lg font-bold mb-1 relative z-10 text-indigo-400 uppercase tracking-wider">Прогноз ИИ по предмету</h3>
              <p className="text-2xl font-bold mb-6 relative z-10">{activeSubjectData?.name || 'Предмет'}</p>
              
              <div className="space-y-4 relative z-10">
                <div>
                  <div className="flex justify-between text-sm mb-1 text-slate-300"><span>Текущий уровень освоения</span> <span>{activeSubjectProgress}%</span></div>
                  <div className="w-full h-2 bg-slate-700 rounded-full"><div className="h-full bg-slate-400 rounded-full transition-all duration-1000" style={{ width: `${activeSubjectProgress}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1 font-bold text-emerald-400"><span>Прогноз через 30 дней*</span> <span>{forecastProgress}%</span></div>
                  <div className="w-full h-2 bg-slate-700 rounded-full"><div className="h-full bg-emerald-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${forecastProgress}%` }} /></div>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4 relative z-10">*При условии регулярных занятий на платформе.</p>
            </section>

            <section className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm flex items-center gap-2"><Activity className="w-4 h-4 text-slate-400"/> Активность за 28 дней</h3>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {heatmap.map((level: number, i: number) => (
                  <div 
                    key={i} 
                    className={`aspect-square rounded-md transition-colors ${
                      level === 0 ? 'bg-slate-100 dark:bg-slate-800' : 
                      level === 1 ? 'bg-emerald-200 dark:bg-emerald-900' : 
                      level === 2 ? 'bg-emerald-400 dark:bg-emerald-600' : 
                      'bg-emerald-500 dark:bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    }`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-3">
                <span>Меньше занятий</span>
                <span>Больше занятий</span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}