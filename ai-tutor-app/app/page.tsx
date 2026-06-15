"use client";

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Bot, Sparkles, BrainCircuit, PenTool, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 selection:bg-indigo-500/30 font-sans overflow-hidden transition-colors duration-300">
      
      {/* Декоративные фоновые элементы */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/20 blur-[120px] mix-blend-multiply dark:mix-blend-lighten" />
        <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-teal-500/10 blur-[120px] mix-blend-multiply dark:mix-blend-lighten" />
      </div>

      {/* Верхняя панель навигации */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight">
            ИИ<span className="text-indigo-600 dark:text-indigo-400">-Репетитор</span>
          </span>
        </div>
        <Link href="/auth" className="hidden sm:flex items-center gap-2 font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          Войти в кабинет <ArrowRight className="w-4 h-4" />
        </Link>
      </nav>

      {/* Главный блок (Hero Section) */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 flex flex-col items-center text-center">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-8 border border-indigo-100 dark:border-indigo-500/20 shadow-sm"
        >
          <Sparkles className="w-4 h-4" /> Твоя персональная образовательная платформа
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-black tracking-tight mb-8 max-w-4xl leading-tight"
        >
          Учись на максимум без стресса и <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-teal-500">скучной зубрежки</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mb-12"
        >
          Нейросеть объяснит любую тему простым языком, проверит твои решения на интерактивной доске и автоматически создаст умные карточки для запоминания.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <button
            onClick={() => router.push('/auth')}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 group"
          >
            Начать учиться бесплатно
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Сетка преимуществ */}
        <motion.div
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 w-full text-left"
        >
          {[
            {
              icon: <Bot className="w-8 h-8 text-indigo-500" />,
              title: "Умный чат с ИИ",
              desc: "Моментально разбирает теорию по полочкам и генерирует структурированные конспекты с формулами."
            },
            {
              icon: <PenTool className="w-8 h-8 text-teal-500" />,
              title: "Интерактивная доска",
              desc: "Рисуй решения задач от руки, а нейросеть проверит их с помощью встроенного компьютерного зрения."
            },
            {
              icon: <BrainCircuit className="w-8 h-8 text-rose-500" />,
              title: "Флеш-карточки",
              desc: "Автоматическое создание карточек из диалогов для быстрого интервального повторения перед экзаменами."
            }
          ].map((feat, i) => (
            <div key={i} className="bg-white dark:bg-[#1e293b]/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 p-8 rounded-3xl hover:border-indigo-500/50 transition-colors shadow-sm group">
              <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {feat.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </motion.div>

      </main>
    </div>
  );
}