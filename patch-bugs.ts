import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Fix the bug where adding a word overwrites custom username
content = content.replace(
  `username: user.displayName || 'Unknown Student',`,
  `username: userStats.username || user.displayName || 'Unknown Student',`
);
content = content.replace(
  `username: user.displayName || 'Unknown Student',`,
  `username: userStats.username || user.displayName || 'Unknown Student',`
);

// 2. Change "Email Developer" to In-App "Contact Developer" and add "Share App"
const menuOld = `<a 
                     href="mailto:hidenori19720716@gmail.com"
                     onClick={() => setShowMenu(false)}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Send strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Email Developer</span>
                   </a>`;

const menuNew = `<button 
                     onClick={async () => {
                        setShowMenu(false);
                        try {
                           const qAdmin = query(collection(db, 'users'), where('email', '==', 'hidenori19720716@gmail.com'));
                           const adminSnap = await getDocs(qAdmin);
                           if (!adminSnap.empty) {
                              setActiveChatUserId(adminSnap.docs[0].id);
                              setCurrentView('chat');
                           } else {
                              alert('Developer account not found yet!');
                           }
                        } catch(e) { console.error(e); }
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Send strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Contact Developer</span>
                   </button>
                   <button 
                     onClick={() => {
                        setShowMenu(false);
                        const link = "https://ais-pre-d44gybgksgdz4p7h6uegqr-386528757659.asia-east1.run.app";
                        navigator.clipboard.writeText(link).then(() => alert('Link copied to clipboard!'));
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Share2 strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Share App</span>
                   </button>`;

content = content.replace(menuOld, menuNew);

// 3. Remove "Inbox" from Home Header / Menu if necessary. 
// "dmはメニューにいれて、ホームには要らないかも"
// Inbox is currently in the Menu. Let's just suppress it if they don't need it.
// Actually, earlier you asked to remove it. Let's remove Inbox from menu entirely, leaving only Contact Developer.
const inboxOld = `<button 
                     onClick={() => {
                       setCurrentView('inbox');
                       setShowMenu(false);
                     }}
                     className="flex items-center justify-between px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <div className="flex items-center gap-3">
                       <Bell strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                       <span className="font-bold tracking-tight text-sm">Inbox</span>
                     </div>
                     {notifications.filter(n => !n.read).length > 0 && (
                        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{notifications.filter(n => !n.read).length}</span>
                     )}
                   </button>`;

content = content.replace(inboxOld, "");

fs.writeFileSync('src/App.tsx', content);
