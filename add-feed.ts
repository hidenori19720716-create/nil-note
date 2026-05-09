import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Add Activity type
content = content.replace(
  /export interface UserStats {/,
  `export interface Activity {
  id: string;
  userId: string;
  username: string;
  type: 'add_word' | 'message';
  word?: string;
  difficulty?: number;
  message?: string;
  createdAt: number;
}

export interface UserStats {`
);

// Add Activity state
content = content.replace(
  /const \[myPlaylists, setMyPlaylists\] = useState<Playlist\[\]>\(\[\]\);/,
  `const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);`
);

// Add Activity listener (add it right above \`const playlistsRef\`)
content = content.replace(
  /const playlistsRef = collection\(db, 'playlists'\);/,
  `const activitiesRef = collection(db, 'activities');
    const qActivities = query(activitiesRef, orderBy('createdAt', 'desc'), limit(50));
    const unsubActivities = onSnapshot(qActivities, (snapshot) => {
      const data: Activity[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Activity);
      });
      setActivities(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'activities'));

    const playlistsRef = collection(db, 'playlists');`
);

// Add onSendMessage to App
content = content.replace(
  /const handleCreatePlaylist = async /,
  `const handleSendMessage = async (msg: string) => {
    if (!user || !userStats) return;
    try {
      const activityRef = doc(collection(db, 'activities'));
      await setDoc(activityRef, {
        userId: user.uid,
        username: userStats.username || user.displayName || 'Unknown',
        type: 'message',
        message: msg,
        createdAt: Date.now()
      });
    } catch(e) {
      handleFirestoreError(e, OperationType.CREATE, 'activities');
    }
  };

  const handleCreatePlaylist = async `
);

// Pass activities & onSendMessage to Leaderboard
content = content.replace(
  /<Leaderboard users=\{leaderboard\} currentUserId=\{user\?\.uid \|\| ''\} \/>/,
  `<Leaderboard users={leaderboard} currentUserId={user?.uid || ''} activities={activities} onSendMessage={handleSendMessage} />`
);

// Update Leaderboard signature
content = content.replace(
  /function Leaderboard\(\{ users, currentUserId \}: \{ users: UserStats\[\], currentUserId: string \}\) {/,
  `function Leaderboard({ users, currentUserId, activities, onSendMessage }: { users: UserStats[], currentUserId: string, activities: Activity[], onSendMessage: (msg: string) => void }) {
  const [message, setMessage] = React.useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };
`
);

// Rewrite the structural return of Leaderboard to add a two-column layout
content = content.replace(
  /<div className="max-w-2xl mx-auto w-full">/,
  `<div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
     {/* Left: Leaderboard (cols-2 on lg) */}
     <div className="lg:col-span-2">` // we will close it by replacing the bottom </div>
);

// Replace the final </div> of Leaderboard
content = content.replace(
  /      <\/div>\n    <\/div>\n  \)\n}\n\n\/\/ \-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\-\n\/\/ Playlists Component/,
  `      </div>
     </div>

     {/* Right: Activity & Chat */}
     <div className="flex flex-col h-[600px] bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 shadow-lg dark:shadow-lg overflow-hidden relative">
       <div className="p-4 border-b border-neutral-200 dark:border-white/10 font-bold font-sans uppercase shrink-0">Arena Feed</div>
       
       <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col-reverse">
         {activities.map(act => (
           <div key={act.id} className="text-sm">
             <span className="font-bold">{act.username}</span>
             {act.type === 'add_word' ? (
                <span className="text-black/60 dark:text-white/60"> added <span className="font-bold text-black dark:text-white uppercase">{act.word}</span> <span className="opacity-50">({act.difficulty} pts)</span></span>
             ) : (
                <span className="text-black/80 dark:text-white/80 break-words">: {act.message}</span>
             )}
             <div className="text-[10px] text-black/40 dark:text-white/40">{new Date(act.createdAt).toLocaleTimeString()}</div>
           </div>
         ))}
         {activities.length === 0 && <div className="text-center text-black/40 dark:text-white/40 text-sm mt-4 uppercase">No activity yet.</div>}
       </div>

       <div className="p-3 border-t border-neutral-200 dark:border-white/10 shrink-0">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input 
               value={message}
               onChange={e => setMessage(e.target.value)}
               placeholder="Chat or cheer..." 
               className="flex-1 px-3 py-2 text-sm bg-neutral-100 dark:bg-neutral-900 border rounded-xl border-neutral-200 dark:border-white/10 focus:outline-none"
               maxLength={100}
            />
            <button type="submit" disabled={!message.trim()} className="px-3 py-2 bg-black dark:bg-white text-white dark:text-black rounded-xl text-sm font-bold disabled:opacity-50">Send</button>
          </form>
       </div>
     </div>
    </div>
  )
}

// ----------------------
// Playlists Component`
);

fs.writeFileSync('src/App.tsx', content);
