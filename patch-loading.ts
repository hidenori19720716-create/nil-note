import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(
  `const [words, setWords] = useState<Word[]>([]);`,
  `const [words, setWords] = useState<Word[]>([]);
  const [wordsLoading, setWordsLoading] = useState(true);`
);

content = content.replace(
  `    const unsubWords = onSnapshot(qWords, (snapshot) => {
      const data: Word[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Word);
      });
      setWords(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'users/words'));`,
  `    const unsubWords = onSnapshot(qWords, (snapshot) => {
      const data: Word[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Word);
      });
      setWords(data);
      setWordsLoading(false);
    }, (error) => {
      setWordsLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'users/words');
    });`
);

content = content.replace(
  `function VocabList({ words, userStats, onDelete, onToggleMastered, onUpdateWord }: { words: Word[], userStats: UserStats | null, onDelete: (id: string, m: boolean, d: number) => void, onToggleMastered: (id: string, m: boolean, d: number) => void, onUpdateWord: (id: string, updates: Partial<Word>) => void }) {`,
  `function VocabList({ words, userStats, isLoading, onDelete, onToggleMastered, onUpdateWord }: { words: Word[], userStats: UserStats | null, isLoading?: boolean, onDelete: (id: string, m: boolean, d: number) => void, onToggleMastered: (id: string, m: boolean, d: number) => void, onUpdateWord: (id: string, updates: Partial<Word>) => void }) {`
);

content = content.replace(
  `  if (words.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 opacity-50">`,
  `  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 opacity-50 animate-in fade-in duration-500 delay-300 fill-mode-backwards">
        <div className="w-10 h-10 border-4 border-black/20 dark:border-white/20 border-t-[#007aff] rounded-full animate-spin mb-4"></div>
        <p className="text-[#1d1d1f]/70 dark:text-[#f5f5f7]/70 font-semibold text-sm">Loading Notebook...</p>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 opacity-50">`
);

content = content.replace(
  `<VocabList 
            words={words} 
            userStats={userStats}
            onDelete={handleDeleteWord}`,
  `<VocabList 
            words={words} 
            userStats={userStats}
            isLoading={wordsLoading}
            onDelete={handleDeleteWord}`
);

fs.writeFileSync('src/App.tsx', content);
console.log('loading patched');
