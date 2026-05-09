import fs from 'fs';

let content = fs.readFileSync('src/index.css', 'utf-8');
content = content.replace(
  '@apply bg-[#1d1d1f] dark:bg-[#f5f5f7] text-[#f5f5f7] dark:text-[#1d1d1f] px-5 py-2.5 font-semibold tracking-wide text-[15px] flex items-center justify-center transition-all duration-300 active:scale-[0.98] rounded-[20px];',
  '@apply bg-black/10 dark:bg-white/20 text-[#1d1d1f] dark:text-[#f5f5f7] px-5 py-2.5 font-bold tracking-wide text-[15px] flex items-center justify-center transition-all duration-300 active:scale-[0.98] rounded-[20px];'
);
fs.writeFileSync('src/index.css', content);

let appContent = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Initial theme set to light
appContent = appContent.replace(
  "const initialTheme = window.localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');",
  "const initialTheme = window.localStorage.getItem('theme') || 'light';"
);

// 2. Score number
appContent = appContent.replace(
  `className="text-6xl sm:text-7xl font-semibold tracking-tighter text-[#1d1d1f] dark:text-[#f5f5f7] drop-shadow-sm"`,
  `className="text-6xl sm:text-7xl font-semibold tracking-tighter text-black/60 dark:text-white/60 drop-shadow-sm"`
);

// 3. Loading logo: Revert scale
appContent = appContent.replace(
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.75] sm:scale-[2.5] drop-shadow-sm pointer-events-none select-none" style={{ WebkitTouchCallout: 'none' }} />`,
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 pointer-events-none select-none drop-shadow-sm" style={{ WebkitTouchCallout: 'none' }} />`
);

// 4. Header logo: remove scale and overlap
appContent = appContent.replace(
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.75] sm:scale-[2.5] drop-shadow-sm pointer-events-none select-none" style={{ WebkitTouchCallout: 'none' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.style.display = 'flex'; }} />`,
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.1] sm:scale-[1.25] drop-shadow-sm pointer-events-none select-none" style={{ WebkitTouchCallout: 'none' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.style.display = 'flex'; }} />`
);

appContent = appContent.replace(
  `<figure className="h-12 flex items-center justify-center shrink-0 pointer-events-none select-none" style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}>`,
  `<figure className="h-10 flex items-center justify-center shrink-0 pointer-events-none select-none" style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}>`
);

// 5. Replace InboxView placeholder
const inboxOld = `function InboxView({ currentUser, onChatSelect, notifications, onNotificationsRead }: { currentUser: any, onChatSelect: (uid: string) => void, notifications: any[], onNotificationsRead: () => void }) {
  // Minimal placeholder implementation since it was lost
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in mt-10 text-center text-black/50">
      <div>[Inbox Offline Temp]</div>
    </div>
  )
}`;

const inboxNew = `function InboxView({ currentUser, onChatSelect, notifications, onNotificationsRead }: { currentUser: any, onChatSelect: (uid: string) => void, notifications: any[], onNotificationsRead: () => void }) {
  React.useEffect(() => {
     onNotificationsRead();
  }, []);

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6 pt-6">
      <h2 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center gap-2">
        <MessageSquare className="w-6 h-6" /> Messages
      </h2>
      
      {notifications.length > 0 ? (
         <div className="space-y-2">
            {notifications.map(n => (
              <div 
                key={n.id} 
                onClick={() => { if(n.type === 'message') onChatSelect(n.fromUserId); }}
                className="apple-glass rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition-transform"
              >
                 <div className="w-12 h-12 bg-[#007aff]/10 text-[#007aff] rounded-full flex items-center justify-center shrink-0">
                    <UserIcon className="w-6 h-6" />
                 </div>
                 <div className="flex-1">
                    <p className="font-semibold text-sm">New message from Global Network</p>
                    <p className="text-xs opacity-60">Tap to start chatting</p>
                 </div>
                 {!n.read && <div className="w-3 h-3 bg-red-500 rounded-full" />}
              </div>
            ))}
         </div>
      ) : (
         <div className="text-center py-12 apple-glass rounded-[32px]">
            <MessageSquare className="w-12 h-12 mx-auto text-black/20 dark:text-white/20 mb-4" />
            <p className="font-medium text-black/40 dark:text-white/40">No messages yet.</p>
         </div>
      )}
    </div>
  )
}`;

appContent = appContent.replace(inboxOld, inboxNew);

// 6. Replace ChatView placeholder
const chatOld = `function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
  // Minimal placeholder
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in mt-10">
      <button onClick={onBack} className="text-sm font-bold flex items-center gap-2"><ArrowLeft className="w-4 h-4"/> Back</button>
      <div className="text-center text-black/50">[Chat Offline Temp]</div>
    </div>
  )
}`;

const chatNew = `function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
  const [messages, setMessages] = React.useState<DMMessage[]>([]);
  const [text, setText] = React.useState('');

  React.useEffect(() => {
    // Generate a consistent ID based on the two users
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    const q = query(collection(db, 'conversations', convoId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, snap => {
       const msgs = snap.docs.map(d => ({id: d.id, ...d.data()}) as DMMessage);
       setMessages(msgs);
    });
    return unsub;
  }, [otherUserId]);

  const hSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!text.trim()) return;
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    
    // Add message
    await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
       senderId: currentUser.uid,
       text,
       createdAt: Date.now()
    });
    
    // Set notification for the other user
    await setDoc(doc(collection(db, 'users', otherUserId, 'notifications')), {
       userId: otherUserId,
       fromUserId: currentUser.uid,
       type: 'message',
       read: false,
       createdAt: Date.now()
    });

    setText('');
  };

  return (
    <div className="max-w-2xl mx-auto w-full flex flex-col h-[70vh] apple-glass rounded-[32px] overflow-hidden">
      <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center gap-3 backdrop-blur-md z-10">
        <button onClick={onBack} className="w-10 h-10 apple-button shrink-0"><ArrowLeft className="w-5 h-5"/></button>
        <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center shrink-0">
           <UserIcon className="w-5 h-5 opacity-50" />
        </div>
        <div className="font-bold">Chat</div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col">
         {messages.length === 0 ? (
            <div className="mt-auto text-center p-8 opacity-50 font-medium text-sm">Start a conversation</div>
         ) : messages.map(m => {
            const isMe = m.senderId === currentUser.uid;
            return (
              <div key={m.id} className={cn("max-w-[75%] rounded-2xl p-3 px-4 text-sm font-medium", isMe ? "bg-[#007aff] text-white self-end" : "bg-black/5 dark:bg-white/10 self-start")}>
                 {m.text}
              </div>
            )
         })}
      </div>
      
      <form onSubmit={hSend} className="p-4 border-t border-black/5 dark:border-white/5 bg-white/50 dark:bg-black/50 backdrop-blur-md">
        <div className="relative flex items-center">
          <input 
            value={text} onChange={e=>setText(e.target.value)} 
            placeholder="iMessage..." 
            className="w-full bg-black/5 dark:bg-white/5 px-4 pr-12 py-3 rounded-full outline-none focus:ring-2 focus:ring-[#007aff]/50 transition-all font-medium placeholder:opacity-50"
          />
          <button type="submit" disabled={!text.trim()} className="absolute right-2 w-8 h-8 bg-[#007aff] hover:bg-[#0071e3] transition-colors rounded-full flex items-center justify-center text-white disabled:opacity-50 disabled:bg-black/10 dark:disabled:bg-white/10 dark:disabled:text-white/50">
             <ArrowRight className="w-4 h-4" strokeWidth={3} />
          </button>
        </div>
      </form>
    </div>
  )
}`;

appContent = appContent.replace(chatOld, chatNew);

fs.writeFileSync('src/App.tsx', appContent);
