import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Revert header logo size, and push it up slightly to avoid overlapping "Notebook" tab
content = content.replace(
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.1] sm:scale-[1.25] drop-shadow-sm pointer-events-none select-none" style={{ WebkitTouchCallout: 'none' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.style.display = 'flex'; }} />`,
  `className="h-full w-auto object-contain invert dark:invert-0 opacity-90 scale-[1.75] sm:scale-[2.5] origin-bottom sm:-translate-y-2 drop-shadow-sm pointer-events-none select-none" style={{ WebkitTouchCallout: 'none' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.style.display = 'flex'; }} />`
);

fs.writeFileSync('src/App.tsx', content);

let cssContent = fs.readFileSync('src/index.css', 'utf-8');

cssContent = cssContent.replace(
  `@apply bg-black/10 dark:bg-white/20 text-[#1d1d1f] dark:text-[#f5f5f7] px-5 py-2.5 font-bold tracking-wide text-[15px] flex items-center justify-center transition-all duration-300 active:scale-[0.98] rounded-[20px];`,
  `@apply bg-black/5 dark:bg-white/10 text-black/60 dark:text-white/60 px-5 py-2.5 font-bold tracking-wide text-[15px] flex items-center justify-center transition-all duration-300 active:scale-[0.98] rounded-[20px];`
);

fs.writeFileSync('src/index.css', cssContent);

console.log("Done");
