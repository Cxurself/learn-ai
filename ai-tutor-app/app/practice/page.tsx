"use client";

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, PenTool, CheckCircle2, XCircle, Loader2, Target, Brain, Eraser, Type, MousePointer2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import ProtectedRoute from '@/components/ProtectedRoute';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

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

const formatMessage = (text: string) => {
  if (!text) return '';
  return text
    .replace(/\\\(/g, '$')
    .replace(/\\\)/g, '$')
    .replace(/\\\[/g, '$$') 
    .replace(/\\\]/g, '$$'); 
};

export default function PracticePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeSubject, setActiveSubject] = useState('math');
  const [grade, setGrade] = useState(10);
  
  const [task, setTask] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  
  const [isGeneratingTask, setIsGeneratingTask] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const [inputMode, setInputMode] = useState<'text' | 'draw'>('text');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (user) {
      getDoc(doc(db, 'users', user.uid)).then(snap => {
        if (snap.exists()) {
          if (snap.data().grade) setGrade(Number(snap.data().grade));
          if (snap.data().selectedSubject) setActiveSubject(snap.data().selectedSubject);
        }
      });
    }
  }, [user]);

  useEffect(() => {
    if (inputMode === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#4f46e5'; 
      }
    }
  }, [inputMode]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.beginPath(); 
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
      }
    }
  };

  const generateTask = async () => {
    setIsGeneratingTask(true);
    setTask('');
    setFeedback(null);
    setUserAnswer('');
    if (inputMode === 'draw') clearCanvas();
    
    const subjectName = SUBJECTS.find(s => s.id === activeSubject)?.name;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [{ role: 'user', content: `Сгенерируй одну интересную задачу уровня ${grade} класса по предмету ${subjectName}. В ответе напиши ТОЛЬКО текст задачи, без решения и без подсказок.` }], 
          subject: subjectName, 
          grade 
        })
      });
      const data = await res.json();
      if (data.reply) setTask(data.reply);
    } catch (error) {
      alert("Ошибка генерации задачи");
    } finally {
      setIsGeneratingTask(false);
    }
  };

  const checkAnswer = async () => {
    if (!user) return;
    
    let contentPayload: any[] = [
      { 
        type: "text", 
        text: `Вот задача: "${task}". Проверь мое решение. Твой ответ должен начинаться со слова "ПРАВИЛЬНО" или "НЕПРАВИЛЬНО", а дальше краткое объяснение. ВАЖНО: абсолютно все числа, переменные и дроби оборачивай в знаки доллара $...$ (например, $x=5$ или $\\frac{1}{2}$). Не пиши формулы без знаков доллара!` 
      }
    ];

    if (inputMode === 'text') {
      if (!userAnswer.trim()) return;
      contentPayload[0].text += ` Мой текстовый ответ: "${userAnswer}".`;
    } 
    else if (inputMode === 'draw' && canvasRef.current) {
      const base64Image = canvasRef.current.toDataURL('image/png');
      contentPayload.push({
        type: "image_url",
        image_url: { url: base64Image }
      });
    }

    setIsChecking(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [{ role: 'user', content: contentPayload }], 
          subject: 'Проверка задач', 
          grade 
        })
      });
      
      const data = await res.json();
      const replyText = data.reply || '';
      
      const isCorrect = replyText.toLowerCase().includes('правильно') && !replyText.toLowerCase().includes('неправильно');
      setFeedback({ isCorrect, message: replyText.replace(/правильно[.,:!?]*\s*/i, '').replace(/неправильно[.,:!?]*\s*/i, '') });

      if (isCorrect) {
        await updateDoc(doc(db, 'users', user.uid), {
          'stats.solved': increment(1),
          'xp': increment(50)
        });
      }
    } catch (error) {
      alert("Ошибка проверки");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100">
        
        <div className="w-full md:w-72 bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-slate-800 shrink-0 p-4 flex flex-col">
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 mb-8 text-slate-500 hover:text-indigo-500 transition-colors font-medium w-fit">
            <ChevronLeft className="w-5 h-5" /> Назад
          </button>
          
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-500" /> Дисциплины
          </h2>
          
          <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0 h-[300px] md:h-auto overflow-y-auto">
            {SUBJECTS.map((sub) => (
              <button
                key={sub.id}
                onClick={() => { setActiveSubject(sub.id); setTask(''); setFeedback(null); }}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all text-left whitespace-nowrap md:whitespace-normal shrink-0 md:shrink border ${
                  activeSubject === sub.id 
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border-indigo-200 dark:border-indigo-500/30' 
                    : 'bg-slate-50 dark:bg-slate-800/50 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <span>{sub.icon}</span> {sub.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-3xl mx-auto">
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                  <PenTool className="w-8 h-8 text-indigo-500" /> Практика
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Решай задачи и получай опыт (XP)</p>
              </div>
              <button 
                onClick={generateTask} 
                disabled={isGeneratingTask}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
              >
                {isGeneratingTask ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
                Дать задачу
              </button>
            </div>

            {task ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                
                <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm text-lg leading-relaxed markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                    {formatMessage(task)}
                  </ReactMarkdown>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                  
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold">Твое решение:</h3>
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                      <button 
                        onClick={() => setInputMode('text')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-colors ${inputMode === 'text' ? 'bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}
                      >
                        <Type className="w-4 h-4" /> Текст
                      </button>
                      <button 
                        onClick={() => setInputMode('draw')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-colors ${inputMode === 'draw' ? 'bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}
                      >
                        <MousePointer2 className="w-4 h-4" /> Доска
                      </button>
                    </div>
                  </div>

                  {inputMode === 'text' ? (
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="Напиши решение или финальный ответ..."
                      className="w-full bg-slate-50 dark:bg-[#0b1120] p-4 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[160px] resize-y mb-4"
                    />
                  ) : (
                    <div className="relative mb-4">
                      <canvas
                        ref={canvasRef}
                        width={800}
                        height={400}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full bg-white border border-slate-200 dark:border-slate-700 rounded-xl cursor-crosshair touch-none"
                        style={{ maxWidth: '100%', height: 'auto', aspectRatio: '2/1' }}
                      />
                      <button 
                        onClick={clearCanvas}
                        className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg shadow-sm transition-colors"
                        title="Очистить доску"
                      >
                        <Eraser className="w-5 h-5" />
                      </button>
                    </div>
                  )}

                  <button 
                    onClick={checkAnswer}
                    disabled={isChecking || (inputMode === 'text' && !userAnswer.trim())}
                    className="w-full bg-emerald-500 text-white py-4 rounded-xl font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    {isChecking ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Проверить решение'}
                  </button>
                </div>

                {feedback && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`p-6 rounded-3xl border ${feedback.isCorrect ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30' : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'}`}>
                    <div className="flex items-start gap-4">
                      {feedback.isCorrect ? <CheckCircle2 className="w-8 h-8 text-emerald-500 shrink-0" /> : <XCircle className="w-8 h-8 text-rose-500 shrink-0" />}
                      <div>
                        <h3 className={`font-bold text-lg mb-2 ${feedback.isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {feedback.isCorrect ? 'Абсолютно верно! +50 XP' : 'Где-то ошибка'}
                        </h3>
                        <div className="text-slate-700 dark:text-slate-300 markdown-content">
                           <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                             {formatMessage(feedback.message)}
                           </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

              </motion.div>
            ) : (
              <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                <PenTool className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Готов размять мозги?</h3>
                <p className="text-slate-500">Нажми «Дать задачу», выбери режим "Текст" или "Доска" и отправь решение на проверку нейросети.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </ProtectedRoute>
  );
}