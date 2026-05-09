import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');
content = content.replace("import { BookOpen,", "import { BookOpen, Menu, ListMusic,");
const leaderboardStr = `
function Leaderboard({ users, currentUserId, activities, follows, onFollow }: any) {
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in pb-20 mt-10">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Arena Ranks</h2>
        <p className="opacity-40 font-semibold text-[10px] tracking-widest uppercase mt-2">// GLOBAL_COMPETITION</p>
      </div>
      <div className="apple-glass rounded-[32px] p-2 space-y-2">
        {users.map((u: any, idx: number) => (
          <div key={u.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-black/5 dark:bg-white/5">
            <div className="w-8 text-center font-black text-xl opacity-20">#{idx + 1}</div>
            <div className="flex-1 text-center sm:text-left">
               <div className="font-bold">{u.username || 'Anonymous'}</div>
               <div className="text-xs opacity-50">Score: {u.totalUnknownScore || 0}</div>
            </div>
          </div>
        ))}
        {users.length === 0 && (
          <div className="p-8 text-center opacity-50 font-medium">No players yet.</div>
        )}
      </div>
    </div>
  );
}
`;
if (!content.includes('function Leaderboard')) {
  content = content + '\n' + leaderboardStr;
}
fs.writeFileSync('src/App.tsx', content);
