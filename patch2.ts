import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Force single selection for examples
content = content.replace(
  `onClick={() => {
                    const newSet = new Set(selectedIndices);
                    if (newSet.has(i)) newSet.delete(i);
                    else newSet.add(i);
                    setSelectedIndices(newSet);
                  }}`,
  `onClick={() => {
                    setSelectedIndices(new Set([i]));
                  }}`
);

// 2. Add Contact Developer / Admin to Menu
content = content.replace(
  `<button 
                     onClick={() => {
                        setTheme(theme === 'dark' ? 'light' : 'dark');
                        setShowMenu(false);
                     }}`,
  `<a 
                     href="mailto:hidenori19720716@gmail.com"
                     onClick={() => setShowMenu(false)}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Send strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Email Developer</span>
                   </a>
                   <button 
                     onClick={() => {
                        setTheme(theme === 'dark' ? 'light' : 'dark');
                        setShowMenu(false);
                     }}`
);

fs.writeFileSync('src/App.tsx', content);
