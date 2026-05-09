import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Button cleanups
content = content.replace(/apple-button px-4 py-2 shrink-0 rounded-xl/g, 'apple-button shrink-0');
content = content.replace(/apple-button px-4 py-2/g, 'apple-button');
content = content.replace(/shrink-0-primary/g, 'apple-button-primary shrink-0');
content = content.replace(/apple-button rounded-xl/g, 'apple-button');
content = content.replace(/apple-button shrink-0 rounded-2xl/g, 'apple-button shrink-0');
content = content.replace(/apple-button rounded-2xl/g, 'apple-button');

// Other classes
content = content.replace(/border rounded-3xl/g, 'apple-glass rounded-2xl');
content = content.replace(/border-black dark:border-neutral-700/g, 'border-black/5 dark:border-white/5');
content = content.replace(/bg-neutral-100 dark:bg-neutral-800/g, 'bg-[#1d1d1f]/5 dark:bg-white/10');
content = content.replace(/bg-neutral-100 dark:bg-neutral-900 text-\[#1d1d1f\] dark:text-\[#f5f5f7\]/g, 'apple-glass');
content = content.replace(/hover:bg-neutral-50 dark:hover:bg-neutral-900/g, 'hover:bg-black/5 dark:hover:bg-white/5');
content = content.replace(/hover:bg-neutral-100 dark:hover:bg-neutral-800/g, 'hover:bg-black/5 dark:hover:bg-white/5');
content = content.replace(/bg-neutral-50 dark:bg-neutral-900/g, 'apple-glass');

fs.writeFileSync('src/App.tsx', content);
console.log('Done refactoring classes in App.tsx');
