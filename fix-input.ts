import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Fix the input
content = content.replace(
  'className="w-full px-4 py-3 bg-white dark:bg-[#111] border rounded-2xl border-neutral-200 dark:border-white/10 focus:outline-none text-black dark:text-white font-sans shadow-lg dark:shadow-lg"',
  'className="w-full px-4 py-3 bg-white dark:bg-[#111] border rounded-2xl border-neutral-200 dark:border-white/10 outline-none transition-all text-black dark:text-white font-sans focus:shadow-md focus:border-neutral-400 dark:focus:border-white/30"'
);

fs.writeFileSync('src/App.tsx', content);
