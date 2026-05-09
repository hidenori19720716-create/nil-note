import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const leaderboardOld = `function Leaderboard({ users, currentUserId, activities, follows, onFollow }: any) {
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
               <div className="text-xs opacity-50 text-right">{u.totalUnknownScore || 0} pts</div>
            </div>
          </div>
        ))}
        {users.length === 0 && (
          <div className="p-8 text-center opacity-50 font-medium">No players yet.</div>
        )}
      </div>
    </div>
  );
}`;

const leaderboardNew = `function Leaderboard({ users, currentUserId, activities, follows, onFollow, onUnfollow, onMessageClick }: any) {
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in pb-20 pt-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Arena Ranks</h2>
        <p className="opacity-40 font-semibold text-[10px] tracking-widest uppercase mt-2">// GLOBAL_COMPETITION</p>
      </div>
      <div className="apple-glass rounded-[32px] p-2 space-y-2">
        {users.map((u: any, idx: number) => {
          const isMe = u.id === currentUserId;
          const isFollowing = follows?.find((f: any) => f.followingId === u.id);
          
          return (
          <div key={u.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-3xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
            <div className="w-8 text-center font-black text-2xl opacity-20 shrink-0">#{idx + 1}</div>
            <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between w-full">
               <div className="text-center sm:text-left flex-1 mb-3 sm:mb-0">
                 <div className="font-bold text-lg">{u.username || 'Anonymous'} {isMe && <span className="ml-2 text-xs bg-black/10 dark:bg-white/10 px-2 py-1 rounded-full font-semibold">YOU</span>}</div>
                 <div className="text-sm opacity-60 font-medium tracking-wide mt-1">{u.totalUnknownScore || 0} pts &nbsp;&middot;&nbsp; {u.addedWordsCount || 0} words</div>
               </div>
               
               {!isMe && (
                  <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0">
                     <button
                        onClick={() => onMessageClick(u.id)}
                        className="apple-button w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                     >
                        <MessageSquare className="w-4 h-4" />
                     </button>
                     <button
                        onClick={() => isFollowing ? onUnfollow?.(isFollowing.id) : onFollow?.(u.id)}
                        className={cn("px-4 py-2 text-xs font-bold rounded-full transition-all", isFollowing ? "apple-button" : "bg-[#007aff] text-white hover:bg-[#0071e3] active:scale-95")}
                     >
                        {isFollowing ? 'Following' : 'Follow'}
                     </button>
                  </div>
               )}
            </div>
          </div>
        )})}
        {users.length === 0 && (
          <div className="p-8 text-center opacity-50 font-medium">No players yet.</div>
        )}
      </div>
    </div>
  );
}`;

content = content.replace(leaderboardOld, leaderboardNew);

fs.writeFileSync('src/App.tsx', content);

console.log('patched');
