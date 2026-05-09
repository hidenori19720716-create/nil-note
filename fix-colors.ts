import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace green elements with white in dark mode, and black in light mode as appropriate.
content = content.replace(/#90b84c/g, 'white');
content = content.replace(/#C2D7AA/g, 'white');

// Also remove empty notebook huge box outline
// Find: <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 border-4 border-dashed border-black dark:border-white bg-white dark:bg-black shadow-[12px_12px_0_0_#000] dark:shadow-[12px_12px_0_0_white]">
// and remove borders and backgrounds.

fs.writeFileSync('src/App.tsx', content);
