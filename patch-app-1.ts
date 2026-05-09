import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Imports
content = content.replace(
  /type: 'add_word' \| 'message';/,
  "type: 'add_word';" // Activities will no longer have 'message'
);

content = content.replace(
  /from '\.\/types';/,
  ", Follow, Conversation, DMMessage, Notification } from './types';"
);

content = content.replace(
  /Sun \} from 'lucide-react';/,
  "Sun, Bell, Heart, Send, MessageSquare } from 'lucide-react';"
);

// 2. View State
content = content.replace(
  /\| 'feed'/,
  "| 'feed' | 'inbox' | 'chat'"
);
content = content.replace(
  /\|\| currentView === 'feed'\)/,
  "|| currentView === 'feed' || currentView === 'inbox' || currentView === 'chat')"
);

// 3. New states
content = content.replace(
  /const \[sharedPlaylistId, setSharedPlaylistId\] = useState<string \| null>\(initialPlaylistId\);/,
  `const [sharedPlaylistId, setSharedPlaylistId] = useState<string | null>(initialPlaylistId);
  const [follows, setFollows] = useState<Follow[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);`
);

// 4. Data Subscriptions
const dataSubs = `
    const followsRef = collection(db, 'follows');
    const unsubFollows = onSnapshot(followsRef, snapshot => {
      const data: Follow[] = [];
      snapshot.forEach(d => data.push({ id: d.id, ...d.data() } as Follow));
      setFollows(data);
    }, e => handleFirestoreError(e, OperationType.LIST, 'follows'));

    const notifsRef = collection(db, 'notifications');
    const qNotifs = query(notifsRef, where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubNotifs = onSnapshot(qNotifs, snapshot => {
      const data: Notification[] = [];
      snapshot.forEach(d => data.push({ id: d.id, ...d.data() } as Notification));
      setNotifications(data);
    }, e => handleFirestoreError(e, OperationType.LIST, 'notifications'));

    const activitiesRef = collection(db, 'activities');`;

content = content.replace(/const activitiesRef = collection\(db, 'activities'\);/, dataSubs);

content = content.replace(
  /if \(typeof unsubActivities \!\=\= 'undefined'\) unsubActivities\(\);/,
  `if (typeof unsubActivities !== 'undefined') unsubActivities();
      if (typeof unsubFollows !== 'undefined') unsubFollows();
      if (typeof unsubNotifs !== 'undefined') unsubNotifs();`
);

// 5. Header Notification Bell
const bellIcon = `
            <button 
              onClick={() => setCurrentView('inbox')}
              className="p-2 sm:p-2.5 border rounded-2xl border-transparent hover:border-black dark:hover:border-neutral-800 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {notifications.filter(n => !n.read).length > 0 && (
                 <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white dark:border-black"></span>
              )}
            </button>
`;
content = content.replace(
  /\{theme === 'dark' \? <Sun className="w-5 h-5 text-black dark:text-white" \/> : <Moon className="w-5 h-5" \/>\}/,
  "{theme === 'dark' ? <Sun className=\"w-5 h-5 text-black dark:text-white\" /> : <Moon className=\"w-5 h-5\" />}\n            </button>\n" + bellIcon + "{/*" // comment out old button end part
);
content = content.replace(
  /<\/button>\n                 <\/>/,
  "                 </>"
);

// 6. Navigation: Replace Feed with Inbox in navigation bar
content = content.replace(
  /<Globe className="w-4 h-4 shrink-0" \/>\n                  <span className="hidden sm:inline">Feed<\/span>/,
  '<MessageSquare className="w-4 h-4 shrink-0" />\n                  <span className="hidden sm:inline">Inbox</span>'
);
content = content.replace(/setCurrentView\('feed'\)/g, "setCurrentView('inbox')");
content = content.replace(/currentView === 'feed'/g, "currentView === 'inbox'");

fs.writeFileSync('src/App.tsx', content);
