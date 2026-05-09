import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Adjust header logo
content = content.replace(
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.75] sm:scale-[2.5] origin-bottom sm:-translate-y-2 drop-shadow-sm pointer-events-none select-none"`,
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.5] drop-shadow-sm pointer-events-none select-none"`
);

// 2. Add Camera to imports
content = content.replace(
  `import { BookOpen, Menu, ListMusic, ArrowRight, Plus, Sparkles, Check, BrainCircuit, RefreshCw, Trash2, ArrowLeft, Trophy, LogIn, LogOut, Library, Share2, Copy, User as UserIcon, Moon, Sun, MessageSquare, Send, Globe, Bell, Heart, BookMarked } from 'lucide-react';`,
  `import { BookOpen, Menu, ListMusic, ArrowRight, Plus, Sparkles, Check, BrainCircuit, RefreshCw, Trash2, ArrowLeft, Trophy, LogIn, LogOut, Library, Share2, Copy, User as UserIcon, Moon, Sun, MessageSquare, Send, Globe, Bell, Heart, BookMarked, Camera } from 'lucide-react';`
);

// 3. Update DMMessage type
let typesContent = fs.readFileSync('src/types.ts', 'utf-8');
typesContent = typesContent.replace(
  `export interface DMMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: number;
}`,
  `export interface DMMessage {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  createdAt: number;
}`
);
fs.writeFileSync('src/types.ts', typesContent);

// 4. Update InboxView
const oldInboxMatch = `function InboxView({ currentUser, onChatSelect, notifications, onNotificationsRead }: { currentUser: any, onChatSelect: (uid: string) => void, notifications: any[], onNotificationsRead: () => void }) {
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

const newInboxMatch = `function InboxView({ currentUser, onChatSelect, notifications, onNotificationsRead }: { currentUser: any, onChatSelect: (uid: string) => void, notifications: any[], onNotificationsRead: () => void }) {
  const [inboxUsers, setInboxUsers] = React.useState<any[]>([]);

  React.useEffect(() => {
     onNotificationsRead();

     const fetchUsers = async () => {
         const usersSet = new Set<string>();
         notifications.forEach(n => {
           if (n.type === 'message') usersSet.add(n.fromUserId);
         });
         
         const qFollows = query(collection(db, 'follows'), where('followerId', '==', currentUser.uid));
         const followSnap = await getDocs(qFollows);
         followSnap.forEach(d => usersSet.add(d.data().followingId));
         
         const adminEmail = 'hidenori19720716@gmail.com';
         const qAdmin = query(collection(db, 'users'), where('email', '==', adminEmail));
         const adminSnap = await getDocs(qAdmin);
         if (!adminSnap.empty) {
            usersSet.add(adminSnap.docs[0].id);
         }
         
         // Remove self
         usersSet.delete(currentUser.uid);
         
         const loadedUsers: any[] = [];
         
         for (const uid of Array.from(usersSet)) {
             const docSnap = await getDoc(doc(db, 'users', uid));
             if (docSnap.exists()) {
                 loadedUsers.push({ id: docSnap.id, ...docSnap.data() });
             }
         }
         
         setInboxUsers(loadedUsers);
     };
     fetchUsers();
  }, [notifications.length, currentUser.uid]);

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6 pt-6 pb-24">
      <h2 className="text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center gap-2 px-4 sm:px-0">
        <MessageSquare className="w-8 h-8 opacity-80" /> Messages
      </h2>
      
      {inboxUsers.length > 0 ? (
         <div className="space-y-2 px-2 sm:px-0">
            {inboxUsers.map(u => {
              const hasUnread = notifications.some(n => n.fromUserId === u.id && !n.read && n.type === 'message');
              const isAdmin = u.email === 'hidenori19720716@gmail.com';
              return (
              <div 
                key={u.id} 
                onClick={() => onChatSelect(u.id)}
                className="apple-glass rounded-3xl p-4 flex items-center gap-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition-all"
              >
                 <div className={cn("w-12 h-12 rounded-full flex items-center justify-center shrink-0", isAdmin ? "bg-amber-500/10 text-amber-500" : "bg-[#007aff]/10 text-[#007aff]")}>
                    <UserIcon className="w-6 h-6" />
                 </div>
                 <div className="flex-1">
                    <p className="font-semibold text-[16px] flex items-center gap-2">{u.username} {isAdmin && <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-md font-bold tracking-wider uppercase">Admin</span>}</p>
                    <p className="text-sm opacity-60">Tap to chat with {u.username}</p>
                 </div>
                 {hasUnread && <div className="w-3 h-3 bg-[#007aff] rounded-full" />}
              </div>
            )})}
         </div>
      ) : (
         <div className="text-center py-12 apple-glass rounded-[32px] mx-4 sm:mx-0">
            <MessageSquare className="w-12 h-12 mx-auto text-black/20 dark:text-white/20 mb-4" />
            <p className="font-medium text-black/40 dark:text-white/40">No friends yet. Follow someone from Ranks or Discover to start chatting!</p>
         </div>
      )}
    </div>
  )
}`;

content = content.replace(oldInboxMatch, newInboxMatch);


// 5. Update ChatView
const oldChatMatch = `function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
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

const newChatMatch = `function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
  const [messages, setMessages] = React.useState<DMMessage[]>([]);
  const [text, setText] = React.useState('');
  const [isUploading, setIsUploading] = React.useState(false);
  const [otherUser, setOtherUser] = React.useState<any>(null);

  React.useEffect(() => {
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    const q = query(collection(db, 'conversations', convoId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, snap => {
       const msgs = snap.docs.map(d => ({id: d.id, ...d.data()}) as DMMessage);
       setMessages(msgs);
    });
    
    getDoc(doc(db, 'users', otherUserId)).then(snap => {
       if (snap.exists()) setOtherUser(snap.data());
    });
    
    return unsub;
  }, [otherUserId]);
  
  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = async () => {
         const canvas = document.createElement('canvas');
         const MAX_WIDTH = 800;
         const MAX_HEIGHT = 800;
         let width = img.width;
         let height = img.height;

         if (width > height) {
           if (width > MAX_WIDTH) {
             height *= MAX_WIDTH / width;
             width = MAX_WIDTH;
           }
         } else {
           if (height > MAX_HEIGHT) {
             width *= MAX_HEIGHT / height;
             height = MAX_HEIGHT;
           }
         }
         canvas.width = width;
         canvas.height = height;
         const ctx = canvas.getContext('2d');
         ctx?.drawImage(img, 0, 0, width, height);
         
         const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
         
         const convoId = [currentUser.uid, otherUserId].sort().join('_');
         await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
            senderId: currentUser.uid,
            imageUrl: dataUrl,
            createdAt: Date.now()
         });
         
         await setDoc(doc(collection(db, 'users', otherUserId, 'notifications')), {
            userId: otherUserId,
            fromUserId: currentUser.uid,
            type: 'message',
            read: false,
            createdAt: Date.now()
         });
         
         setIsUploading(false);
      };
      if (typeof event.target?.result === 'string') {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const hSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!text.trim() && !isUploading) return;
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    
    await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
       senderId: currentUser.uid,
       text,
       createdAt: Date.now()
    });
    
    await setDoc(doc(collection(db, 'users', otherUserId, 'notifications')), {
       userId: otherUserId,
       fromUserId: currentUser.uid,
       type: 'message',
       read: false,
       createdAt: Date.now()
    });

    setText('');
  };
  
  const bottomRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className="max-w-2xl mx-auto w-full flex flex-col h-[75vh] apple-glass border border-black/5 dark:border-white/5 rounded-[32px] overflow-hidden mt-6 shadow-sm">
      <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center gap-3 backdrop-blur-md z-10 sticky top-0 bg-white/50 dark:bg-[#1d1d1f]/50">
        <button onClick={onBack} className="w-10 h-10 apple-button shrink-0"><ArrowLeft className="w-5 h-5"/></button>
        <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center shrink-0">
           <UserIcon className="w-5 h-5 opacity-50" />
        </div>
        <div className="font-bold text-lg">{otherUser ? otherUser.username : 'Chat'}</div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col relative z-0">
         {messages.length === 0 ? (
            <div className="mt-auto text-center p-8 opacity-50 font-medium text-sm">Start a conversation via Messages</div>
         ) : messages.map((m, idx) => {
            const isMe = m.senderId === currentUser.uid;
            const isLast = idx === messages.length - 1;
            return (
              <div key={m.id} className={cn("max-w-[75%] rounded-[24px] p-3 px-4 text-[15px] font-medium shadow-sm leading-relaxed", isMe ? "bg-[#007aff] text-white self-end rounded-br-md" : "bg-black/5 dark:bg-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] self-start rounded-bl-md")}>
                 {m.imageUrl ? (
                    <img src={m.imageUrl} alt="attachment" className="rounded-xl w-full h-auto" />
                 ) : (
                    <div className="break-words">{m.text}</div>
                 )}
                 {isLast && <div ref={bottomRef} />}
              </div>
            )
         })}
      </div>
      
      <div className="p-4 border-t border-black/5 dark:border-white/5 bg-white/50 dark:bg-[#1d1d1f]/50 backdrop-blur-md shrink-0 flex items-center gap-2">
         {/* custom file upload button */}
         <label className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all text-[#007aff]", isUploading ? "opacity-50 cursor-not-allowed bg-black/5 dark:bg-white/10" : "bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer")}>
            <input type="file" accept="image/*" className="hidden" onChange={uploadImage} disabled={isUploading} />
            <Camera className="w-5 h-5" />
         </label>
         
         <form onSubmit={hSend} className="relative flex-1 flex items-center">
          <input 
            value={text} onChange={e=>setText(e.target.value)} 
            placeholder={isUploading ? "Uploading..." : "iMessage"} 
            disabled={isUploading}
            className="w-full bg-black/5 dark:bg-white/5 px-4 pr-12 py-3 rounded-[20px] outline-none focus:ring-2 focus:ring-[#007aff]/50 transition-all font-medium placeholder:opacity-50"
          />
          <button type="submit" disabled={!text.trim() || isUploading} className="absolute right-2 w-8 h-8 bg-[#007aff] hover:bg-[#0071e3] transition-colors rounded-full flex items-center justify-center text-white disabled:opacity-50 disabled:bg-[#007aff]/30">
             <ArrowRight className="w-4 h-4" strokeWidth={3} />
          </button>
        </form>
      </div>
    </div>
  )
}`;
content = content.replace(oldChatMatch, newChatMatch);

fs.writeFileSync('src/App.tsx', content);

console.log('done');
