import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const newQuizMode = `function QuizMode({ words, onFinish, onToggleMastered }: { words: Word[], onFinish: () => void, onToggleMastered?: (id: string, mastered: boolean) => void }) {
  const [filter, setFilter] = useState<'all' | 'word' | 'idiom'>('all');
  const [sortOrder, setSortOrder] = useState<'added' | 'difficulty' | 'alphabetical'>('added');
  
  const filteredWords = words.filter(w => {
    const isIdiom = w.word.trim().includes(' ');
    if (filter === 'word') return !isIdiom;
    if (filter === 'idiom') return isIdiom;
    return true;
  });

  const quizWords = [...filteredWords].sort((a, b) => {
    const isIdiomA = a.word.trim().includes(' ') ? 1 : 0;
    const isIdiomB = b.word.trim().includes(' ') ? 1 : 0;
    if (isIdiomA !== isIdiomB) return isIdiomA - isIdiomB;

    if (sortOrder === 'difficulty') return b.difficulty - a.difficulty;
    if (sortOrder === 'alphabetical') return a.word.localeCompare(b.word);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    if (currentIndex >= quizWords.length && quizWords.length > 0) setCurrentIndex(0);
  }, [quizWords.length, currentIndex]);

  // Lock body scroll just in case
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (quizWords.length === 0) {
    return (
      <div className="fixed inset-0 pt-16 z-40 bg-[#f5f5f7] dark:bg-[#000000] flex flex-col items-center justify-center text-center p-8 font-sans">
        <div className="w-20 h-20 border-2 border-dashed border-black/30 dark:border-white/30 rounded-3xl flex items-center justify-center mb-6 text-[#1d1d1f] dark:text-[#f5f5f7]">
          <BookMarked strokeWidth={1} className="w-8 h-8 opacity-50" />
        </div>
        <h2 className="text-xl font-bold mb-4 tracking-tighter">[NO_DATA_FOUND]</h2>
        <button onClick={onFinish} className="px-8 py-3 bg-black text-white dark:bg-white dark:text-black rounded-xl font-semibold mt-4 text-sm transiton-transform active:scale-95">Return to Notebook</button>
      </div>
    );
  }
  
  const current = quizWords[currentIndex];
  if (!current) return null;

  const handleNext = () => {
    if (currentIndex < quizWords.length - 1) {
      if (showAnswer) {
        setShowAnswer(false);
        setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
      } else {
         setCurrentIndex(prev => prev + 1);
      }
    } else {
      onFinish();
    }
  };

  return (
    <div className="fixed inset-0 top-16 z-40 bg-[#f5f5f7]/80 dark:bg-[#000000]/80 backdrop-blur-3xl flex flex-col items-center justify-start overflow-hidden py-6 px-4 sm:px-6 font-sans border-t border-black/5 dark:border-white/5">
      <div className="w-full max-w-md h-full flex flex-col">
        {/* Top Controls */}
        <div className="flex flex-col items-center gap-4 shrink-0 mb-6 w-full">
          <div className="flex justify-between items-center w-full px-2 text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase">
            <span>{currentIndex + 1} / {quizWords.length}</span>
            <select 
               value={sortOrder}
               onChange={(e) => { setSortOrder(e.target.value as any); setCurrentIndex(0); setShowAnswer(false); }}
               className="bg-transparent font-bold border-none outline-none cursor-pointer text-black/40 dark:text-white/40 text-right appearance-none"
            >
               <option className="text-black" value="added">Newest</option>
               <option className="text-black" value="difficulty">Difficulty</option>
               <option className="text-black" value="alphabetical">A-Z</option>
            </select>
          </div>
          
          <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-xl w-full max-w-[240px]">
             {(['all', 'word', 'idiom'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => { setFilter(f); setCurrentIndex(0); setShowAnswer(false); }}
                  className={cn(
                    "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all",
                    filter === f ? "bg-white dark:bg-neutral-800 text-black dark:text-white shadow-sm" : "opacity-60 hover:opacity-100 text-black dark:text-white"
                  )}
                >
                  {f === 'word' ? 'Words' : f === 'idiom' ? 'Idioms' : 'All'}
                </button>
             ))}
          </div>
        </div>

        {/* Card Area - Flex-1 so it takes remaining space */}
        <div className="flex-1 w-full relative mb-6">
          <div 
             className="absolute inset-0 apple-glass rounded-[32px] overflow-hidden flex flex-col cursor-pointer shadow-xl transition-transform duration-500 active:scale-[98%] border border-white/40 dark:border-white/10"
             onClick={() => setShowAnswer(!showAnswer)}
          >
             {!showAnswer ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-300">
                   <h2 className="text-4xl sm:text-5xl font-bold text-black dark:text-white tracking-tight leading-tight break-words w-full">
                     {current.word}
                   </h2>
                   <div className="mt-8 text-xs font-bold tracking-widest uppercase text-black/30 dark:text-white/30 animate-pulse flex items-center gap-2">
                      <RefreshCw strokeWidth={2} className="w-4 h-4" /> Tap to reveal
                   </div>
                </div>
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in-95 duration-300 overflow-y-auto no-scrollbar">
                   <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-8 text-black dark:text-white text-center w-full">
                       {current.meaning}
                   </h3>
                   
                   {current.definitions && (current.definitions.cambridge || current.definitions.oxford || current.definitions.merriamWebster) && (
                     <div className="w-full text-left bg-black/5 dark:bg-white/10 rounded-2xl p-5 mb-4">
                       <p className="font-semibold leading-relaxed text-sm text-black dark:text-white">"{current.definitions.cambridge || current.definitions.oxford || current.definitions.merriamWebster}"</p>
                     </div>
                   )}
                   
                   {current.examples && current.examples[0] && (
                     <div className="w-full text-left bg-black/5 dark:bg-white/10 rounded-2xl p-5">
                       <p className="font-semibold leading-relaxed text-sm text-black dark:text-white">"{current.examples[0].english}"</p>
                       <p className="opacity-60 font-semibold text-xs text-black dark:text-white mt-3">{current.examples[0].japanese}</p>
                     </div>
                   )}
                </div>
             )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="shrink-0 w-full mb-safe pb-4">
           {!showAnswer ? (
             <button 
               onClick={handleNext} 
               className="w-full py-4 text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white font-bold text-sm tracking-widest uppercase transition-colors"
             >
                Skip Entry ->
             </button>
           ) : (
             <div className="flex gap-3 animate-in slide-in-from-bottom-4 fade-in duration-300">
                <button 
                  onClick={() => {
                     if (onToggleMastered) onToggleMastered(current.id, current.mastered);
                     handleNext();
                  }}
                  className="flex-[2] py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-sm"
                >
                  Remembered
                </button>
                <button 
                  onClick={handleNext}
                  className="flex-[1] py-4 apple-glass border border-white/20 dark:border-white/10 rounded-2xl font-bold active:scale-95 transition-all text-sm text-black dark:text-white"
                >
                  Not Yet
                </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}`;

const quizModeRegex = /function QuizMode\(\{ words.*?\} \/\/\s*\-+\s*\/\/\s*Inbox Component/gs;
// finding end of QuizMode is tricky if there's no specific marker. Let's look for "function InboxView"

const parts = content.split('function InboxView');
if (parts.length === 2) {
   const beforeQuiz = parts[0].split('function QuizMode')[0];
   const newContent = beforeQuiz + newQuizMode + '\n\n// ----------------------\n// Inbox Component\n// ----------------------\nfunction InboxView' + parts[1];
   fs.writeFileSync('src/App.tsx', newContent);
   console.log('QuizMode updated successfully.');
} else {
   console.log('Split failed');
}
