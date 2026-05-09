import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const dmComponents = `
// ----------------------
// Inbox Component
// ----------------------
function InboxView({ 
   currentUser, 
   onChatSelect,
   notifications,
   onNotificationsRead
}: { 
   currentUser: any, 
   onChatSelect: (uid: string) => void,
   notifications: Notification[],
   onNotificationsRead: () => void
}) {
   const [conversations, setConversations] = React.useState<Conversation[]>([]);
   
   React.useEffect(() => {
     if (!currentUser) return;
     const q = query(collection(db, 'conversations'), where('participants', 'array-contains', currentUser.uid));
     const unsub = onSnapshot(q, snap => {
       const data: Conversation[] = [];
       snap.forEach(d => data.push({ id: d.id, ...d.data() } as Conversation));
       setConversations(data.sort((a,b) => b.updatedAt - a.updatedAt));
     });
     return () => unsub();
   }, [currentUser]);

   React.useEffect(() => {
     if (notifications.some(n => !n.read)) {
        onNotificationsRead();
     }
   }, [notifications, onNotificationsRead]);

   return (
     <div className="max-w-xl mx-auto w-full flex flex-col gap-8">
       {/* Notifications */}
       <div className="bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 shadow-lg p-6">
          <h2 className="text-xl font-bold font-sans uppercase mb-4 tracking-wider flex items-center gap-2"><Bell className="w-5 h-5"/> Notifications</h2>
          <div className="flex flex-col gap-3">
             {notifications.slice(0, 5).map(n => (
               <div key={n.id} className="text-sm border-b border-neutral-100 dark:border-neutral-900 pb-2 last:border-0">
                  <span className="font-bold">User {n.fromUserId.slice(0,5)}</span> {n.type === 'follow' ? 'started following you!' : 'sent you a message.'}
               </div>
             ))}
             {notifications.length === 0 && <div className="text-sm opacity-50 uppercase tracking-widest font-bold">No recent notifications.</div>}
          </div>
       </div>

       {/* Direct Messages */}
       <div className="bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 shadow-lg p-6">
          <h2 className="text-xl font-bold font-sans uppercase mb-4 tracking-wider flex items-center gap-2"><MessageSquare className="w-5 h-5"/> Direct Messages</h2>
          <div className="flex flex-col gap-2">
             {conversations.map(c => {
                const otherUser = c.participants.find(p => p !== currentUser.uid) || 'Unknown';
                return (
                  <button 
                    key={c.id} 
                    onClick={() => onChatSelect(otherUser)}
                    className="p-4 border rounded-xl border-neutral-200 dark:border-white/10 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors text-left flex items-center gap-4"
                  >
                     <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold">{otherUser.charAt(0)}</div>
                     <div>
                        <div className="font-bold uppercase tracking-wider">User {otherUser.slice(0,5)}</div>
                        <div className="text-xs opacity-50 font-bold tracking-widest mt-1">Updated: {new Date(c.updatedAt).toLocaleDateString()}</div>
                     </div>
                  </button>
                )
             })}
             {conversations.length === 0 && <div className="text-sm opacity-50 uppercase tracking-widest font-bold">No direct messages yet. Go to Leaderboard to message someone.</div>}
          </div>
       </div>
     </div>
   )
}

// ----------------------
// Chat Component
// ----------------------
function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
   const [messages, setMessages] = React.useState<DMMessage[]>([]);
   const [text, setText] = React.useState('');
   const [conversationId, setConversationId] = React.useState<string | null>(null);

   React.useEffect(() => {
     if (!currentUser) return;
     const fetchChat = async () => {
         const q = query(collection(db, 'conversations'), where('participants', 'array-contains', currentUser.uid));
         const snapshot = await getDoc(doc(collection(db, 'dummy'), 'dummy')).catch(() => null); // fake await if needed, wait we can just use subscription.
         // Actually we should create conversation if it doesn't exist, but we can do that on send.
     }
     
     const q = query(collection(db, 'conversations'), where('participants', 'array-contains', currentUser.uid));
     const unsubConv = onSnapshot(q, snap => {
        let found = null;
        snap.forEach(d => {
           const c = d.data() as Conversation;
           if (c.participants.includes(otherUserId)) {
              found = d.id;
           }
        });
        setConversationId(found);
     });
     return () => unsubConv();
   }, [currentUser, otherUserId]);

   React.useEffect(() => {
      if (!conversationId) { setMessages([]); return; }
      const q = query(collection(db, \`conversations/\${conversationId}/messages\`), orderBy('createdAt', 'desc'), limit(50));
      const unsub = onSnapshot(q, snap => {
         const data: DMMessage[] = [];
         snap.forEach(d => data.push({ id: d.id, ...d.data() } as DMMessage));
         setMessages(data.reverse());
      });
      return () => unsub();
   }, [conversationId]);

   const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!text.trim() || !currentUser) return;
      try {
         let selectedConvId = conversationId;
         if (!selectedConvId) {
            const ref = doc(collection(db, 'conversations'));
            selectedConvId = ref.id;
            await setDoc(ref, {
               participants: [currentUser.uid, otherUserId],
               updatedAt: Date.now()
            });
            setConversationId(selectedConvId);
         } else {
            await updateDoc(doc(db, 'conversations', selectedConvId), { updatedAt: Date.now() });
         }

         const msgRef = doc(collection(db, \`conversations/\${selectedConvId}/messages\`));
         await setDoc(msgRef, {
            senderId: currentUser.uid,
            text: text.trim(),
            createdAt: Date.now()
         });

         // send notification
         const notifRef = doc(collection(db, 'notifications'));
         await setDoc(notifRef, {
            userId: otherUserId,
            fromUserId: currentUser.uid,
            type: 'message',
            read: false,
            createdAt: Date.now()
         });

         setText('');
      } catch (err) {
         console.error(err);
      }
   }

   return (
     <div className="max-w-xl mx-auto w-full bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white/10 shadow-lg flex flex-col h-[70vh]">
        <div className="p-4 border-b border-neutral-200 dark:border-white/10 flex items-center gap-4 shrink-0">
           <button onClick={onBack} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-full transition-colors"><ArrowLeft className="w-5 h-5"/></button>
           <h3 className="font-bold uppercase tracking-widest">Chat with User {otherUserId.slice(0,5)}</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           {messages.length === 0 && <div className="text-center font-bold tracking-widest text-sm opacity-50 uppercase mt-10">Say Hi!</div>}
           {messages.map(m => {
              const isMe = m.senderId === currentUser.uid;
              return (
                 <div key={m.id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}>
                    <div className={cn("px-4 py-2 rounded-2xl shadow-sm text-sm", isMe ? "bg-black dark:bg-white text-white dark:text-black" : "border border-neutral-200 dark:border-white/10")}>
                       {m.text}
                    </div>
                 </div>
              )
           })}
        </div>
        <form onSubmit={handleSend} className="p-3 border-t border-neutral-200 dark:border-white/10 flex gap-2 shrink-0">
           <input 
             value={text} 
             onChange={e => setText(e.target.value)} 
             placeholder="Type a message..."
             className="flex-1 px-4 py-2 border rounded-xl border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-neutral-900 text-sm focus:outline-none"
           />
           <button type="submit" disabled={!text.trim()} className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-xl text-sm font-bold disabled:opacity-50 flex items-center justify-center">
             <Send className="w-4 h-4"/>
           </button>
        </form>
     </div>
   )
}
`;

content += '\n' + dmComponents;

fs.writeFileSync('src/App.tsx', content);
