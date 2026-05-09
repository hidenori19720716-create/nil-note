import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add GlobalDictItem to types import
content = content.replace(
  /Follow, Conversation, DMMessage, Notification, Activity/,
  "Follow, Conversation, DMMessage, Notification, Activity, GlobalDictItem"
);

// 2. Add Feed option in nav
content = content.replace(
  /currentView === 'playlists' \? 'bg-black text-white dark:bg-white dark:text-black' : ''\)\}>\n             <Library className="w-5 h-5"\/> <span className="hidden sm:inline">Playlists<\/span>\n           <\/button>/,
  `currentView === 'playlists' ? 'bg-black text-white dark:bg-white dark:text-black' : '')}>
             <Library className="w-5 h-5"/> <span className="hidden sm:inline">Playlists</span>
           </button>
           <button onClick={() => setCurrentView('feed')} className={cn("px-4 py-2 font-mono font-bold uppercase tracking-widest text-sm rounded-none border-2 border-transparent hover:border-black dark:hover:border-white transition-all flex items-center gap-2", currentView === 'feed' ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white' : '')}>
             <Globe className="w-5 h-5"/> <span className="hidden sm:inline">Online</span>
           </button>`
);

content = content.replace(
  /<span className="text-xl font-bold uppercase font-sans tracking-tight">AI Vocab Notebook<\/span>/,
  '<span className="text-xl font-bold uppercase font-mono tracking-tight">nil.note_</span>'
);

// We need a GlobalFeed view component
const feedComponentCode = `
// ----------------------
// Global Feed Component
// ----------------------
function GlobalFeedView({ currentUser, onAddWord }: { currentUser: any, onAddWord: (w: any) => Promise<void> }) {
  const [globalWords, setGlobalWords] = React.useState<GlobalDictItem[]>([]);
  
  React.useEffect(() => {
    const q = query(collection(db, 'globalDictionary'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(q, snap => {
      const data: GlobalDictItem[] = [];
      snap.forEach(doc => data.push({ id: doc.id, ...doc.data() } as GlobalDictItem));
      setGlobalWords(data);
    }, e => handleFirestoreError(e, OperationType.LIST, 'globalDictionary'));
    return () => unsub();
  }, []);

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 font-mono">
      <div className="flex items-center justify-between border-b-4 border-black dark:border-white pb-4">
        <h2 className="text-3xl font-bold uppercase"><Globe className="w-8 h-8 inline-block mr-2" /> Global Activity</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {globalWords.map(w => (
          <div key={w.id} className="border-2 border-black dark:border-white p-4 relative group hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors">
             <div className="font-bold text-2xl uppercase mb-2 group-hover:underline cursor-pointer">{w.word}</div>
             <div className="text-sm border-b-2 border-dashed border-black/20 dark:border-white/20 pb-2 mb-2">{w.meaning}</div>
             <div className="text-xs uppercase text-neutral-500 font-bold">Discovered by: {w.discovererName}</div>
             {currentUser && w.discovererId !== currentUser.uid && (
               <button onClick={() => onAddWord(w)} className="mt-4 w-full border-2 border-black dark:border-white py-2 uppercase font-bold text-xs hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors">
                 Save to my list
               </button>
             )}
          </div>
        ))}
        {globalWords.length === 0 && <div className="col-span-full py-12 text-center uppercase tracking-widest border-2 border-dashed border-black/30 dark:border-white/30">No global activities yet.</div>}
      </div>
    </div>
  );
}

`;

content = content.replace(
  /\/\/\s+----------------------\s+\/\/\s+Playlists Component/,
  feedComponentCode + '// ----------------------\n// Playlists Component'
);

// Connect the Feed View in the main switch
content = content.replace(
  /\{currentView === 'shared-playlist' && sharedPlaylistId && \(/,
  `{currentView === 'feed' && (
          <GlobalFeedView currentUser={user} onAddWord={handleAddWord} />
        )}
        {currentView === 'shared-playlist' && sharedPlaylistId && (`
);

fs.writeFileSync('src/App.tsx', content);

