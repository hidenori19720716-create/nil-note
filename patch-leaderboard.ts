import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// The leaderboard signature
content = content.replace(
  /function Leaderboard\(\{ users, currentUserId, activities, onSendMessage \}: \{ users: UserStats\[\], currentUserId: string, activities: Activity\[\], onSendMessage: \(msg: string\) => void \}\) \{/,
  `function Leaderboard({ 
    users, 
    currentUserId, 
    activities, 
    follows,
    onFollow,
    onUnfollow,
    onMessageClick
  }: { 
    users: UserStats[], 
    currentUserId: string, 
    activities: Activity[],
    follows: Follow[],
    onFollow: (targetId: string) => void,
    onUnfollow: (targetId: string) => void,
    onMessageClick: (targetId: string) => void
  }) {`
);

// We need to rebuild Leaderboard to show followers/following and follow buttons.
// Find the Grid component
const leaderboardRender = `
            <div className="flex flex-col gap-3">
              {users.map((u, i) => {
                const isMe = u.id === currentUserId;
                const isFollowing = follows.some(f => f.followerId === currentUserId && f.followingId === u.id);
                // compute followers count
                const followersCount = follows.filter(f => f.followingId === u.id).length;
                const followingCount = follows.filter(f => f.followerId === u.id).length;

                return (
                 <div key={u.id} className={cn("p-4 border rounded-2xl flex items-center justify-between", isMe ? "bg-black dark:bg-white text-white dark:text-black border-transparent" : "bg-white dark:bg-black border-neutral-200 dark:border-white/10")}>
                    <div className="flex items-center gap-4">
                      <div className={cn("w-8 text-center font-bold font-sans", isMe ? "text-white/80 dark:text-black/80" : "text-black/50 dark:text-white/50")}>
                         #{i + 1}
                      </div>
                      <img src={u.photoURL || \`https://ui-avatars.com/api/?name=\${u.username}&background=random\`} alt={u.username} className="w-10 h-10 rounded-full shrink-0 object-cover bg-white dark:bg-black" />
                      <div>
                         <div className="font-bold uppercase tracking-wider">{u.username}</div>
                         <div className="flex gap-3 text-xs uppercase tracking-widest font-bold mt-1 opacity-70">
                            <span>{followersCount} Followers</span>
                            <span>{followingCount} Following</span>
                         </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={cn("text-right font-sans", isMe ? "text-white/80 dark:text-black/80" : "text-black/50 dark:text-white/50")}>
                        <div className="text-2xl font-black leading-none">{u.totalUnknownScore}</div>
                        <div className="text-[10px] uppercase tracking-widest font-bold mt-1">Total Score</div>
                      </div>
                      {!isMe && currentUserId && (
                         <div className="flex flex-col gap-2 ml-4">
                           <button onClick={() => isFollowing ? onUnfollow(u.id) : onFollow(u.id)} className={cn("px-3 py-1.5 text-xs font-bold uppercase tracking-widest rounded-xl transition-all border", isFollowing ? "bg-black/10 dark:bg-white/10 text-black dark:text-white border-transparent" : "bg-black dark:bg-white text-white dark:text-black border-transparent hover:scale-105")}>
                             {isFollowing ? 'Following' : 'Follow'}
                           </button>
                           <button onClick={() => onMessageClick(u.id)} className="px-3 py-1.5 text-xs bg-transparent border border-neutral-200 dark:border-white/10 rounded-xl font-bold uppercase tracking-widest hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all">
                             Message
                           </button>
                         </div>
                      )}
                    </div>
                 </div>
                );
              })}
            </div>
`;

// Replace mapping section
content = content.replace(
  /<div className="flex flex-col gap-3">[\s\S]*?<\/div>\n              \}\)\}\n            <\/div>/,
  leaderboardRender
);

// We need to drop Arena Feed Chat input inside the Leaderboard view 
content = content.replace(
  /<div className="p-3 border-t border-neutral-200 dark:border-white\/10 shrink-0">[\s\S]*?<\/form>\n       <\/div>/,
  ''
);

// Drop the empty string / message state from Leaderboard
content = content.replace(
  /const \[message, setMessage\] = React\.useState\(''\);\n  \n  const handleSubmit = \(e: React\.FormEvent\) => \{\n    e\.preventDefault\(\);\n    if\(message\.trim\(\)\) \{\n      onSendMessage\(message\.trim\(\)\);\n      setMessage\(''\);\n    \}\n  \};\n/,
  ''
);


fs.writeFileSync('src/App.tsx', content);
