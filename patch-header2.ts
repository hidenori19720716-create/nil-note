import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add showMenu state
if (!content.includes('const [showMenu, setShowMenu] = useState(false);')) {
  content = content.replace(
    'const [activePlaylistForQuiz, setActivePlaylistForQuiz] = useState<Playlist | null>(null);',
    'const [activePlaylistForQuiz, setActivePlaylistForQuiz] = useState<Playlist | null>(null);\n  const [showMenu, setShowMenu] = useState(false);'
  );
}

// 2. Replace header right section
const headerStart = content.indexOf('<header className="fixed top-0');
const headerEnd = content.indexOf('</header>', headerStart) + 9;

if (headerStart !== -1 && headerEnd !== -1) {
  const newHeader = `<header className="fixed top-0 inset-x-0 apple-glass border-b border-white/40 dark:border-white/10 z-50 flex flex-col">
        <div className="h-16 flex items-center justify-between px-4 max-w-5xl mx-auto w-full relative">
          <div className="flex items-center gap-3 flex-1 overflow-hidden">
            <div className="flex items-center active:scale-95 transition-transform cursor-pointer overflow-hidden p-1" onClick={() => setCurrentView('list')}>
              <figure className="h-14 w-40 sm:w-64 flex items-center justify-start shrink-0 mix-blend-darken dark:mix-blend-lighten relative">
                 <img src="/logo.png" alt="nil note logo" className="w-full h-full object-contain object-left invert-0 dark:invert scale-[3.5] sm:scale-[4] origin-left ml-2" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.style.display = 'flex'; }} />
                 <div className="hidden w-10 h-10 bg-gradient-to-br from-[#1d1d1f] to-[#3a3a3c] dark:from-white dark:to-[#e5e5ea] items-center justify-center text-white dark:text-[#1d1d1f] rounded-[14px] shadow-sm border border-white/20 dark:border-black/10">
                   <BookOpen strokeWidth={1.25} className="w-5 h-5" />
                 </div>
              </figure>
            </div>
            {['add', 'quiz', 'chat', 'shared-playlist'].includes(currentView) ? (
              <button
                 onClick={() => {
                    window.history.pushState({}, '', '/');
                    setCurrentView('list');
                    setSharedPlaylistId(null);
                    setActivePlaylistForQuiz(null);
                 }}
                 className="flex items-center gap-1 text-[#1d1d1f] dark:text-[#f5f5f7] font-bold text-sm bg-black/5 dark:bg-white/10 px-4 py-2 rounded-2xl active:opacity-70 transition-all hover:bg-black/10 dark:hover:bg-white/20 ml-2 shrink-0"
              >
                 <ArrowLeft strokeWidth={2.5} className="w-4 h-4" /> 
                 Back
              </button>
            ) : null}
          </div>
          
          <div className="flex items-center gap-2 relative shrink-0">
             <button 
               onClick={() => setShowMenu(!showMenu)}
               className="p-2 apple-button shrink-0 relative flex items-center justify-center"
             >
               <Menu strokeWidth={1.5} className="w-6 h-6" />
               {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white dark:border-black shadow-sm pulse"></span>
               )}
             </button>
             
             {showMenu && (
               <>
                 <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)}></div>
                 <div className="absolute top-full right-0 mt-3 w-56 apple-glass border border-white/40 dark:border-white/10 rounded-2xl shadow-xl flex flex-col p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                   {user && (
                      <button onClick={() => {
                         setTempName(userStats?.username || user.displayName || '');
                         setIsEditingProfile(true);
                         setShowMenu(false);
                      }} className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full">
                         <UserIcon strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                         <span className="truncate font-bold tracking-tight text-sm flex-1">{userStats?.username || user.displayName || 'Set Name'}</span>
                      </button>
                   )}
                   <button 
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
                   </button>
                   <button 
                     onClick={() => {
                        setTheme(theme === 'dark' ? 'light' : 'dark');
                        setShowMenu(false);
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     {theme === 'dark' ? <Sun strokeWidth={1.5} className="w-5 h-5 opacity-70" /> : <Moon strokeWidth={1.5} className="w-5 h-5 opacity-70" />}
                     <span className="font-bold tracking-tight text-sm">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                   </button>
                   <div className="h-px bg-black/5 dark:bg-white/10 my-1 mx-2"></div>
                   {user && (
                        <button
                           onClick={() => {
                             logout();
                             setShowMenu(false);
                           }}
                           className="flex items-center gap-3 px-3 py-3 hover:bg-red-500/10 rounded-xl transition-colors text-left w-full text-red-500 dark:text-red-400"
                        >
                          <LogOut strokeWidth={1.5} className="w-5 h-5" />
                          <span className="font-bold tracking-tight text-sm">Sign Out</span>
                        </button>
                   )}
                 </div>
               </>
             )}
          </div>
        </div>
        
        {!['add', 'quiz', 'chat', 'shared-playlist'].includes(currentView) && (
          <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pb-3 pt-1 max-w-5xl mx-auto w-full">
                <button
                  onClick={() => setCurrentView('list')}
                  className={cn("flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all  tracking-wide shrink-0", currentView === 'list' ? 'apple-button-active shrink-0' : 'apple-button')}
                >
                  <BookOpen strokeWidth={1.25} className="w-4 h-4 shrink-0" />
                  <span>Notebook</span>
                </button>
                <button
                  onClick={() => setCurrentView('playlists')}
                  className={cn("flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all  tracking-wide shrink-0", currentView === 'playlists' ? 'apple-button-active shrink-0' : 'apple-button')}
                >
                  <ListMusic strokeWidth={1.25} className="w-4 h-4 shrink-0" />
                  <span>Playlists</span>
                </button>
                <button
                  onClick={() => setCurrentView('leaderboard')}
                  className={cn("flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all  tracking-wide shrink-0", currentView === 'leaderboard' ? 'apple-button-active shrink-0' : 'apple-button')}
                >
                  <Trophy strokeWidth={1.25} className="w-4 h-4 shrink-0" />
                  <span>Ranks</span>
                </button>
                <button
                  onClick={() => setCurrentView('feed')}
                  className={cn("flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all  tracking-wide shrink-0", currentView === 'feed' ? 'apple-button-active shrink-0' : 'apple-button')}
                >
                  <Globe strokeWidth={1.25} className="w-4 h-4 shrink-0" />
                  <span>Discover</span>
                </button>
          </nav>
        )}
    </header>`;

  content = content.substring(0, headerStart) + newHeader + content.substring(headerEnd);
}

// 3. Make sure 'Menu' is imported from lucide-react
if (!content.includes('Menu,')) {
  content = content.replace('import { BookOpen,', 'import { BookOpen, Menu,');
}

fs.writeFileSync('src/App.tsx', content);
