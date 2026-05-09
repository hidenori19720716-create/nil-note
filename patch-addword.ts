import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Update `handleAddWord`
const addWordOld = `
      batch.set(newWordRef, newWord);
      // Add activity feed
      const activityRef = doc(collection(db, 'messages'));
      batch.set(activityRef, {
        type: 'activity',
        userId: user.uid,
        username: user.displayName || 'Unknown Student',
        photoURL: user.photoURL || null,
        word: wordData.word,
        timestamp: Date.now()
      });
`;

const addWordNew = `
      batch.set(newWordRef, newWord);
      // Add activity feed
      const activityRef = doc(collection(db, 'messages'));
      batch.set(activityRef, {
        type: 'activity',
        userId: user.uid,
        username: user.displayName || 'Unknown Student',
        photoURL: user.photoURL || null,
        word: wordData.word,
        timestamp: Date.now()
      });

      // Save to global dictionary
      const globalWordRef = doc(db, 'globalDictionary', wordData.word.toLowerCase());
      const globalWordSnap = await getDoc(globalWordRef);
      if (!globalWordSnap.exists()) {
         batch.set(globalWordRef, {
            word: wordData.word.toLowerCase(),
            meaning: wordData.meaning,
            examples: wordData.examples || [],
            definitions: wordData.definitions || {},
            difficulty: wordData.difficulty || 10,
            discovererId: user.uid,
            discovererName: user.displayName || 'Unknown',
            createdAt: Date.now()
         });
      }
`;

content = content.replace(addWordOld, addWordNew);

// Update AddWord component: look up globalDictionary first
const generateOld = `
  const handleGenerate = async () => {
    if (!word) return;
    setIsGenerating(true);
    const data = await generateExamples(word, meaning);
    setGeneratedExamples(data);
    if (!meaning && data.meaning) {
       setMeaning(data.meaning);
    }
    // Select the first one by default if generated
    if (data.examples.length > 0) {
      setSelectedIndices(new Set([0]));
    }
    setIsGenerating(false);
  };
`;

const generateNew = `
  const [globalLookHit, setGlobalLookHit] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!word) return;
    setIsGenerating(true);
    
    try {
       // Lookup first
       const gRef = doc(db, 'globalDictionary', word.toLowerCase());
       const gSnap = await getDoc(gRef);
       if (gSnap.exists()) {
           const gData = gSnap.data() as GlobalDictItem;
           setGlobalLookHit(gData.discovererName);
           setMeaning(gData.meaning);
           setGeneratedExamples({
              examples: gData.examples || [],
              definitions: gData.definitions || {cambridge:'', oxford:'', merriamWebster:''},
              difficulty: gData.difficulty,
              meaning: gData.meaning
           });
           if (gData.examples && gData.examples.length > 0) {
               setSelectedIndices(new Set([0]));
           }
           setIsGenerating(false);
           return;
       }
    } catch(err) {
       console.error("Global lookup failed", err);
    }

    setGlobalLookHit(null);
    const data = await generateExamples(word, meaning);
    setGeneratedExamples(data);
    if (!meaning && data.meaning) {
       setMeaning(data.meaning);
    }
    // Select the first one by default if generated
    if (data.examples.length > 0) {
      setSelectedIndices(new Set([0]));
    }
    setIsGenerating(false);
  };
`;

content = content.replace(generateOld, generateNew);

// Update AddWord UI to show the hit message
const addWordFormOld = `          <input 
            value={word} 
            onChange={e => setWord(e.target.value)} 
            placeholder="E.g. ubiquitous" 
            className="w-full text-4xl font-bold font-sans uppercase bg-transparent outline-none border-b border-neutral-200 dark:border-white/10 pb-2" 
          />`;
const addWordFormNew = `          <input 
            value={word} 
            onChange={e => setWord(e.target.value)} 
            placeholder="E.g. ubiquitous" 
            className="w-full text-4xl font-bold font-mono uppercase bg-transparent outline-none border-b-4 border-black dark:border-white pb-2" 
          />
          {globalLookHit && (
             <div className="mt-4 p-4 border-2 border-black dark:border-white font-mono bg-black/5 dark:bg-white/5 uppercase text-sm font-bold flex items-center gap-2">
                 <Sparkles className="w-5 h-5"/>
                 [Cache Hit] This word was already discovered by {globalLookHit}. AI processing bypassed!
             </div>
          )}`;
content = content.replace(addWordFormOld, addWordFormNew);

fs.writeFileSync('src/App.tsx', content);

