import fs from 'fs';

const quizStr = fs.readFileSync('fix-quiz.ts', 'utf-8');
const match = quizStr.match(/const newQuizMode = `(.*?)`;/s);
const quizCode = match ? match[1] : '';

const inboxAndChat = `
// ----------------------
// Inbox Component
// ----------------------
function InboxView({ currentUser, onChatSelect, notifications, onNotificationsRead }: { currentUser: any, onChatSelect: (uid: string) => void, notifications: any[], onNotificationsRead: () => void }) {
  // Minimal placeholder implementation since it was lost
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in mt-10 text-center text-black/50">
      <div>[Inbox Offline Temp]</div>
    </div>
  )
}

// ----------------------
// Chat Component
// ----------------------
function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
  // Minimal placeholder
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in mt-10">
      <button onClick={onBack} className="text-sm font-bold flex items-center gap-2"><ArrowLeft className="w-4 h-4"/> Back</button>
      <div className="text-center text-black/50">[Chat Offline Temp]</div>
    </div>
  )
}
`;

let content = fs.readFileSync('src/App.tsx', 'utf-8');
const target = '\n// ----------------------\n// Global Feed Component';
const insertIdx = content.indexOf(target);

if (insertIdx !== -1) {
  const newContent = content.substring(0, insertIdx) + '\n\n' + quizCode + '\n' + inboxAndChat + content.substring(insertIdx);
  fs.writeFileSync('src/App.tsx', newContent);
  console.log('Restoration complete!');
} else {
  console.log('Target not found');
}
