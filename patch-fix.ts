import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add Activity to imports
content = content.replace(
  /DMMessage, Notification \} from '\.\/types';/,
  "DMMessage, Notification, Activity } from './types';"
);

// 2. Remove ArenaFeed reference
content = content.replace(
  /\{currentView === 'inbox' && \([\s\S]*?<ArenaFeed currentUser=\{user\} \/>[\s\S]*?\)\}/,
  ""
);

// 3. Fix QuizMode onToggleMastered prop
content = content.replace(
  /onFinish=\{\(\) => \{\n               setCurrentView\(activePlaylistForQuiz \? 'playlists' : 'list'\);\n               setActivePlaylistForQuiz\(null\);\n             \}\}\n             onToggleMastered=\{handleToggleMastered\}/,
  `onFinish={() => {
               setCurrentView(activePlaylistForQuiz ? 'playlists' : 'list');
               setActivePlaylistForQuiz(null);
             }}
             onToggleMastered={(id, m) => handleToggleMastered(id, m, 0)}` // Mocking difficulty with 0 as it's not strictly required in Quiz
);

// 4. SharedPlaylistView was previously taking more props, let's restore those props in its definition
const oldSharedPlaylistHeader = 'function SharedPlaylistView({ playlistId, onBack }: { playlistId: string, onBack: () => void }) {';
const newSharedPlaylistHeader = 'function SharedPlaylistView({ playlistId, currentUser, onAddWord, existingWords, onBack }: { playlistId: string, currentUser: any, onAddWord: (w: any) => Promise<void>, existingWords: any, onBack?: () => void }) {';
content = content.replace(oldSharedPlaylistHeader, newSharedPlaylistHeader);

// Provide dummy onBack if needed
content = content.replace(
  /onBack\} className="flex items-center gap-2/g,
  "onBack} className=\"flex items-center gap-2\"" 
);


fs.writeFileSync('src/App.tsx', content);

