import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const additionalComponents = `
// ----------------------
// Playlists Component
// ----------------------
function PlaylistsView({ words, playlists, onCreatePlaylist, onDeletePlaylist, onQuizPlaylist }: { words: Word[], playlists: Playlist[], onCreatePlaylist: (title: string, w: Word[]) => void, onDeletePlaylist: (id: string) => void, onQuizPlaylist: (p: Playlist) => void }) {
  const [isCreating, setIsCreating] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [selectedWords, setSelectedWords] = React.useState<Set<string>>(new Set());

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || selectedWords.size === 0) return;
    const selected = words.filter(w => selectedWords.has(w.id));
    onCreatePlaylist(newTitle.trim(), selected);
    setIsCreating(false);
    setNewTitle('');
    setSelectedWords(new Set());
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-sans tracking-tight text-neutral-900 dark:text-neutral-100 font-bold uppercase"><Library className="w-8 h-8 inline-block mr-2" /> Playlists</h2>
        <button onClick={() => setIsCreating(!isCreating)} className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black font-bold uppercase tracking-widest text-sm rounded-2xl shadow-lg flex items-center gap-2">
          {isCreating ? 'Cancel' : <><Plus className="w-4 h-4"/> New Playlist</>}
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 p-6 shadow-lg">
          <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Playlist Title..." className="w-full text-xl font-bold font-sans uppercase bg-transparent outline-none border-b border-neutral-200 dark:border-white/10 pb-2 mb-6" />
          <div className="font-bold tracking-widest text-sm text-black/60 dark:text-white/60 mb-4 uppercase">Select Words ({selectedWords.size})</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 max-h-60 overflow-y-auto p-2">
             {words.map(w => (
               <label key={w.id} className={cn("flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-colors", selectedWords.has(w.id) ? "border-black dark:border-white bg-black/5 dark:bg-white/5" : "border-neutral-200 dark:border-white/10")}>
                 <input type="checkbox" checked={selectedWords.has(w.id)} onChange={e => {
                    const newSet = new Set(selectedWords);
                    e.target.checked ? newSet.add(w.id) : newSet.delete(w.id);
                    setSelectedWords(newSet);
                 }} className="accent-black dark:accent-white" />
                 <span className="font-bold uppercase">{w.word}</span>
               </label>
             ))}
          </div>
          <button type="submit" disabled={!newTitle.trim() || selectedWords.size === 0} className="w-full py-4 bg-black dark:bg-white text-white dark:text-black font-bold uppercase tracking-widest rounded-xl disabled:opacity-50">Create Playlist</button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
         {playlists.map(p => (
           <div key={p.id} className="bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 p-6 shadow-lg flex flex-col group">
              <div className="flex items-start justify-between mb-4">
                 <div>
                   <h3 className="text-xl font-bold uppercase tracking-widest mb-1">{p.title}</h3>
                   <div className="text-xs font-bold text-black/50 dark:text-white/50 uppercase">{p.words.length} words</div>
                 </div>
                 <button onClick={() => onDeletePlaylist(p.id)} className="p-2 text-black/40 hover:text-red-500 transition-colors hidden group-hover:block"><Trash2 className="w-4 h-4"/></button>
              </div>
              <div className="flex gap-2 mt-auto pt-6">
                 <button onClick={() => onQuizPlaylist(p)} className="flex-1 py-2 bg-black dark:bg-white text-white dark:text-black font-bold uppercase tracking-widest text-xs rounded-xl flex items-center justify-center gap-2"><BrainCircuit className="w-4 h-4"/> Quiz</button>
                 <button onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.set('playlist', p.id);
                    navigator.clipboard.writeText(url.toString());
                    alert('Copied link to clipboard!');
                 }} className="p-2 border rounded-xl border-neutral-200 dark:border-white/10 hover:bg-neutral-100 dark:hover:bg-neutral-900"><Share2 className="w-4 h-4"/></button>
              </div>
           </div>
         ))}
         {playlists.length === 0 && !isCreating && <div className="col-span-full py-12 text-center text-black/50 dark:text-white/50 font-bold uppercase tracking-widest">No playlists yet.</div>}
      </div>
    </div>
  );
}

// ----------------------
// SharedPlaylist Component
// ----------------------
function SharedPlaylistView({ playlistId, onBack }: { playlistId: string, onBack: () => void }) {
  const [playlist, setPlaylist] = React.useState<Playlist | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchIt = async () => {
       try {
         const pRef = doc(collection(db, 'playlists'), playlistId);
         const snap = await getDoc(pRef);
         if (snap.exists()) setPlaylist({ id: snap.id, ...snap.data() } as Playlist);
       } finally {
         setLoading(false);
       }
    };
    fetchIt();
  }, [playlistId]);

  if (loading) return <div className="text-center py-20 font-bold uppercase tracking-widest text-black/50">Loading...</div>;
  if (!playlist) return <div className="text-center py-20"><div className="font-bold uppercase tracking-widest text-black/50 mb-4">Playlist not found</div><button onClick={onBack} className="text-sm font-bold border-b border-black dark:border-white pb-1">Go Back</button></div>;

  return (
    <div className="max-w-2xl mx-auto w-full space-y-8">
       <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:opacity-70 transition-opacity"><ArrowLeft className="w-4 h-4"/> Back</button>
       <div className="bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 p-8 shadow-lg text-center">
          <Library className="w-12 h-12 mx-auto mb-6" />
          <h2 className="text-3xl font-sans tracking-tight text-neutral-900 dark:text-neutral-100 font-bold uppercase mb-2">{playlist.title}</h2>
          <div className="text-sm font-bold text-black/50 dark:text-white/50 uppercase tracking-widest mb-8">By {playlist.ownerName} • {playlist.words.length} words</div>
          
          <div className="text-left space-y-4 mb-8">
             {playlist.words.map(w => (
               <div key={w.id} className="p-4 border border-neutral-200 dark:border-white/10 rounded-xl">
                  <div className="font-bold uppercase text-lg mb-1">{w.word}</div>
                  <div className="text-black/70 dark:text-white/70">{w.meaning}</div>
               </div>
             ))}
          </div>
          
          <div className="flex gap-4 max-w-sm mx-auto">
             <button onClick={() => {
                 // To Quiz Mode!
             }} className="flex-1 py-4 bg-black dark:bg-white text-white dark:text-black font-bold uppercase tracking-widest rounded-xl disabled:opacity-50">Log in to Quiz</button>
          </div>
       </div>
    </div>
  );
}

`;

content += '\n' + additionalComponents;

fs.writeFileSync('src/App.tsx', content);

