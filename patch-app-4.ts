import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const handlers = `
  const handleNotificationsRead = async () => {
    notifications.forEach(async n => {
       if (!n.read) {
          try {
             await updateDoc(doc(db, 'notifications', n.id), { read: true });
          } catch(e) { }
       }
    })
  };
`;

content = content.replace(
  /const handleFollow = async /,
  handlers + '\n  const handleFollow = async '
);

const views = `
        {currentView === 'inbox' && (
          <InboxView currentUser={user} onChatSelect={(uid) => { setActiveChatUserId(uid); setCurrentView('chat'); }} notifications={notifications} onNotificationsRead={handleNotificationsRead} />
        )}
        {currentView === 'chat' && activeChatUserId && (
          <ChatView currentUser={user} otherUserId={activeChatUserId} onBack={() => setCurrentView('inbox')} />
        )}
`;

content = content.replace(
  /\{currentView === 'shared-playlist' && sharedPlaylistId && \(/,
  views + '\n        {currentView === \'shared-playlist\' && sharedPlaylistId && ('
);

fs.writeFileSync('src/App.tsx', content);
