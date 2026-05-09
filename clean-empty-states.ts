import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace oppressive empty states
content = content.replace(
  /className="col-span-full py-12 text-center text-black\/60 dark:text-white\/60 font-bold font-dotted uppercase tracking-widest border-4 border-dashed border-black dark:border-white"/g,
  'className="col-span-full py-12 text-center text-black/40 dark:text-white/40 font-bold font-dotted uppercase tracking-widest"'
);

// Also check loading states that might be oppressive:
content = content.replace(
  /className="text-center py-12 text-black\/60 dark:text-white\/60 font-bold font-dotted uppercase tracking-widest border-4 border-dashed border-black dark:border-white bg-white dark:bg-black mt-12"/g,
  'className="text-center py-12 text-black/40 dark:text-white/40 font-bold font-dotted uppercase tracking-widest mt-12"'
);

// Also Leaderboard empty state:
// <div className="p-12 text-center text-black/60 dark:text-white/60 font-dotted font-bold uppercase tracking-widest">No contenders yet. Be the first!</div>
// Leaderboard is inside a big box right now. Let's see:
// <div className="bg-white dark:bg-black border-4 border-black dark:border-white shadow-[12px_12px_0_0_#000] dark:shadow-[12px_12px_0_0_white] overflow-hidden">
// That's fine for the leaderboard itself.

fs.writeFileSync('src/App.tsx', content);
