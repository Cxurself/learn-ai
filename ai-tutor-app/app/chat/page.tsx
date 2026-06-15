"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, ChevronLeft, BrainCircuit, Menu, X, Folder, Search, PenTool } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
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
  return text.replace(/\\\(/g, '$').replace(/\\\)/g, '$').replace(/\\\[/g, '$$$').replace(/\\\]/g, '$$$');
};

export default function ChatPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeSubject, setActiveSubject] = useState('math'); 
  const [userGrade, setUserGrade] = useState(10);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isLoading]);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'users', user.uid)).then((snap) => {
      if (snap.exists()) {
        if (snap.data().grade) setUserGrade(Number(snap.data().grade));
        if (snap.data().selectedSubject) setActiveSubject(snap.data().selectedSubject);
      }
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setMessages([]);
    setSearchQuery(''); 
    
    const chatRef = doc(db, 'users', user.uid, 'chats', activeSubject);
    
    const unsubscribe = onSnapshot(chatRef, (docSnap) => {
      if (docSnap.exists()) {
        setMessages(docSnap.data().messages || []);
      } else {
        const subjectName = SUBJECTS.find(s => s.id === activeSubject)?.name;
        setDoc(chatRef, { 
          messages: [{ role: 'assistant', content: `Привет! Я твой ИИ-репетитор по предмету **${subjectName}**. Напиши свой вопрос, и я подробно разберу его по полочкам!` }] 
        });
      }
    });
    return () => unsubscribe();
  }, [user, activeSubject]);

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !user) return;

    const userMessage = { role: 'user', content: input };
    const chatRef = doc(db, 'users', user.uid, 'chats', activeSubject);
    setInput('');
    setSearchQuery('');
    setIsLoading(true);

    try {
      await updateDoc(chatRef, { messages: arrayUnion(userMessage) });
      const subjectName = SUBJECTS.find(s => s.id === activeSubject)?.name || 'Школьная программа';
      
      const strictSubjectPrompt = `${subjectName}. Обязательное условие: структурируй свой ответ, разделяя информацию на логические блоки и подтемы, используя жирные заголовки Markdown.`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, userMessage], 
          subject: strictSubjectPrompt, 
          grade: userGrade 
        })
      });
      const data = await res.json();
      if (data.reply) {
        await updateDoc(chatRef, { messages: arrayUnion({ role: 'assistant', content: data.reply }) });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!user || messages.length < 2) {
      alert("Сначала задай вопрос ИИ-репетитору, чтобы ему было из чего делать карточки!");
      return;
    }
    setIsGeneratingCards(true);
    try {
      const res = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.slice(-5) })
      });
      const data = await res.json();
      if (data.cards && data.cards.length > 0) {
        const cardsRef = doc(db, 'users', user.uid, 'data', 'flashcards');
        const cardsSnap = await getDoc(cardsRef);
        let existingCards = [];
        if (cardsSnap.exists() && cardsSnap.data().cards) {
          existingCards = cardsSnap.data().cards;
        }
        await setDoc(cardsRef, { cards: [...existingCards, ...data.cards] });
        router.push('/flashcards');
      }
    } catch (error) {
      alert("Ошибка генерации карточек. Попробуй еще раз.");
    } finally {
      setIsGeneratingCards(false);
    }
  };

  const activeSubjectData = SUBJECTS.find(s => s.id === activeSubject);
  
  const filteredMessages = messages.filter(msg => 
    msg.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-300 relative">
        
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
              />
              
              <motion.div 
                initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                className="fixed lg:relative z-50 w-72 h-full bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-slate-800/60 shadow-2xl lg:shadow-none flex flex-col"
              >
                <div className="p-4 border-b border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
                  <h2 className="font-bold text-lg flex items-center gap-2">
                    <Folder className="w-5 h-5 text-indigo-500" /> Твои чаты
                  </h2>
                  <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                  {SUBJECTS.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setActiveSubject(sub.id);
                        if (window.innerWidth < 1024) setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                        activeSubject === sub.id 
                          ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold' 
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-medium'
                      }`}
                    >
                      <span className="text-xl">{sub.icon}</span>
                      {sub.name}
                    </button>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col h-full min-w-0">
          <header className="shrink-0 bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/60 shadow-sm z-10">
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <button onClick={() => router.push('/dashboard')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors hidden sm:block" title="На главную">
                  <ChevronLeft className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </button>
                
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors bg-slate-100 dark:bg-slate-800/50">
                  <Menu className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                </button>

                <div className="hidden sm:flex p-2 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-xl">
                  <Bot className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="hidden md:block">
                  <h1 className="font-bold text-lg leading-tight flex items-center gap-2">{activeSubjectData?.icon} {activeSubjectData?.name}</h1>
                  <p className="text-xs text-emerald-500 font-medium">ИИ-Репетитор онлайн</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end max-w-xl">
                <div className="relative flex-1 group hidden md:block">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Поиск по чату..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-transparent dark:border-slate-700/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-400"
                  />
                </div>

                <button 
                  onClick={() => router.push('/practice')}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium rounded-xl hover:bg-indigo-100 transition-colors shrink-0"
                >
                  <PenTool className="w-4 h-4" />
                  <span className="hidden sm:inline text-sm">К задачам</span>
                </button>

                <button 
                  onClick={handleGenerateFlashcards}
                  disabled={isGeneratingCards || messages.length < 2}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium rounded-xl hover:bg-emerald-100 transition-colors disabled:opacity-50 shrink-0"
                >
                  {isGeneratingCards ? <Loader2 className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
                  <span className="hidden lg:inline text-sm">
                    {isGeneratingCards ? 'Создаем...' : 'В карточки'}
                  </span>
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
              
              {searchQuery && filteredMessages.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-slate-500">По запросу «{searchQuery}» ничего не найдено в чате по предмету {activeSubjectData?.name}.</p>
                </div>
              )}

              {filteredMessages.map((msg, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 sm:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-indigo-600' : 'bg-white dark:bg-slate-800 border dark:border-slate-700'}`}>
                    {msg.role === 'user' ? <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-500" />}
                  </div>
                  
                  <div className={`max-w-[90%] sm:max-w-[80%] p-4 sm:p-5 rounded-3xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm shadow-md' : 'bg-white dark:bg-[#1e293b] border dark:border-slate-700/50 rounded-tl-sm shadow-sm'}`}>
                    {msg.role === 'user' ? (
                      <p className="leading-relaxed whitespace-pre-wrap text-sm sm:text-[15px]">{msg.content}</p>
                    ) : (
                      <div className="text-sm sm:text-[15px] leading-relaxed break-words markdown-content">
                        <ReactMarkdown 
                          remarkPlugins={[remarkMath]} 
                          rehypePlugins={[rehypeKatex]}
                          components={{
                            h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-4 mb-2 text-indigo-600 dark:text-indigo-400" {...props} />,
                            h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-4 mb-2 text-indigo-600 dark:text-indigo-400" {...props} />,
                            h3: ({node, ...props}) => <h3 className="text-base font-bold mt-3 mb-2" {...props} />,
                            p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1" {...props} />,
                            code: ({node, inline, ...props}: any) => inline ? <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-indigo-500 dark:text-indigo-300 font-mono text-sm" {...props} /> : <pre className="bg-slate-100 dark:bg-slate-800 p-3 rounded-xl overflow-x-auto my-3"><code className="font-mono text-sm" {...props} /></pre>
                          }}
                        >
                          {formatMessage(msg.content)}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border dark:border-slate-700 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div className="bg-white dark:bg-[#1e293b] border dark:border-slate-700/50 p-4 rounded-3xl rounded-tl-sm flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                    <span className="text-slate-500 text-sm">Разбивает ответ на подтемы...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="shrink-0 bg-white dark:bg-[#0f172a] border-t dark:border-slate-800/60 p-4">
            <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex gap-2 sm:gap-3 items-end">
              <div className="flex flex-1 bg-slate-100 dark:bg-[#1e293b] rounded-3xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/50 transition-all border border-transparent dark:border-slate-700/50">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Введи задачу или вопрос по предмету..."
                  className="flex-1 bg-transparent px-5 py-4 outline-none resize-none max-h-32 min-h-[56px] text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
                  disabled={isLoading}
                  rows={1}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                />
              </div>
              <button type="submit" disabled={isLoading || !input.trim()} className="bg-indigo-600 text-white w-[56px] h-[56px] rounded-full hover:bg-indigo-500 transition-colors disabled:opacity-50 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/25">
                <Send className="w-5 h-5 ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}