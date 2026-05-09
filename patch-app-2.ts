import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Update Leaderboard invocation
const followHandlers = `
  const handleFollow = async (targetId: string) => {
    if (!user) return;
    try {
      const followRef = doc(collection(db, 'follows'));
      await setDoc(followRef, {
        followerId: user.uid,
        followingId: targetId,
        createdAt: Date.now()
      });
      // create Notification
      const notifRef = doc(collection(db, 'notifications'));
      await setDoc(notifRef, {
        userId: targetId,
        fromUserId: user.uid,
        type: 'follow',
        read: false,
        createdAt: Date.now()
      });
    } catch(e) {
      console.error(e);
    }
  };

  const handleUnfollow = async (targetId: string) => {
    if (!user) return;
    try {
       const toDelete = follows.find(f => f.followerId === user.uid && f.followingId === targetId);
       if (toDelete) {
          await deleteDoc(doc(db, 'follows', toDelete.id));
       }
    } catch(e) {
       console.error(e);
    }
  };

  const handleMessageClick = async (targetId: string) => {
    if (!user) return;
    setActiveChatUserId(targetId);
    setCurrentView('chat');
  };
`;

content = content.replace(
  /const handleSendMessage = async \(msg: string\) => \{/,
  followHandlers + '\n  const handleSendMessage = async (msg: string) => {'
);


// Find Leaderboard tag
content = content.replace(
  /<Leaderboard users=\{leaderboard\} currentUserId=\{user\?\.uid \|\| ''\} activities=\{activities\} onSendMessage=\{handleSendMessage\} \/>/,
  `<Leaderboard 
            users={leaderboard} 
            currentUserId={user?.uid || ''} 
            activities={activities} 
            follows={follows}
            onFollow={handleFollow}
            onUnfollow={handleUnfollow}
            onMessageClick={handleMessageClick}
          />`
);


fs.writeFileSync('src/App.tsx', content);
