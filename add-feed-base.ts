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

// Add Activity listener
content = content.replace(
  /const unsubPlaylists = onSnapshot\(qPlaylists, \(snapshot\) => {/,
  `const activitiesRef = collection(db, 'activities');
    const qActivities = query(activitiesRef, orderBy('createdAt', 'desc'), limit(50));
    const unsubActivities = onSnapshot(qActivities, (snapshot) => {
      const data: Activity[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Activity);
      });
      setActivities(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'activities'));

    const unsubPlaylists = onSnapshot(qPlaylists, (snapshot) => {`
);

// Pass activities to Leaderboard
content = content.replace(
  /<Leaderboard users=\{leaderboard\} currentUserId=\{user\?\.uid \|\| ''\} \/>/,
  `<Leaderboard users={leaderboard} currentUserId={user?.uid || ''} activities={activities} />`
);

// Update Leaderboard signature
content = content.replace(
  /function Leaderboard\(\{ users, currentUserId \}: \{ users: UserStats\[\], currentUserId: string \}\) {/,
  `function Leaderboard({ users, currentUserId, activities }: { users: UserStats[], currentUserId: string, activities: Activity[] }) {
  const [message, setMessage] = useState('');
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !currentUserId) return;
    const currentUser = users.find(u => u.id === currentUserId);
    try {
       // Activity creation logic
       const { collection, setDoc, doc } = await import('firebase/firestore');
       const { db } = await import('./main'); // wait, db is passed down? db is exported from App? No, db is accessible.
       // actually db is just available. Let's use it.
    } catch(err) {
       console.error("Error sending message", err);
    }
  }; // Wait, I will just let Leaderboard receive \`onSendMessage\` to keep pure component instead.
`
);

fs.writeFileSync('src/App.tsx', content);
