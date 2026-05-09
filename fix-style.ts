import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Remove hard shadows
content = content.replace(/shadow-\[.*?\]/g, 'shadow-lg');
content = content.replace(/hover:shadow-\[.*?\]/g, 'hover:shadow-xl');
content = content.replace(/dark:shadow-\[.*?\]/g, 'dark:shadow-neutral-900/50');
content = content.replace(/dark:hover:shadow-\[.*?\]/g, 'dark:hover:shadow-neutral-900/50');
content = content.replace(/active:shadow-none/g, '');
content = content.replace(/dark:active:shadow-none/g, '');

// 2. Fix Borders
content = content.replace(/border-4/g, 'border');
content = content.replace(/border-2/g, 'border');
content = content.replace(/border-b-4/g, 'border-b');
content = content.replace(/border-t-4/g, 'border-t');
content = content.replace(/border-black dark:border-\[white\]/g, 'border-neutral-200 dark:border-white/10');
content = content.replace(/border-black dark:border-white/g, 'border-neutral-200 dark:border-white/10');
content = content.replace(/border-transparent hover:border-black dark:hover:border-white/g, 'border-transparent hover:border-neutral-200 dark:hover:border-white/10');

// 3. Add Roundness
// Do a generic replace for border rounding to ensure everything is soft
// We will replace border with `border rounded-2xl` temporarily, then clean up duplicates
content = content.replace(/border /g, 'border rounded-2xl ');
content = content.replace(/border-b rounded-2xl/g, 'border-b');
content = content.replace(/border-t rounded-2xl/g, 'border-t');
content = content.replace(/rounded-2xl rounded-2xl/g, 'rounded-2xl');
content = content.replace(/rounded-3xl rounded-2xl/g, 'rounded-3xl');
content = content.replace(/rounded-none/g, 'rounded-xl');

// Clean up weird background colors
content = content.replace(/hover:bg-black dark:hover:bg-\[white\]/g, 'hover:bg-neutral-100 dark:hover:bg-neutral-800');
content = content.replace(/hover:text-\[white\] dark:hover:text-black/g, '');
content = content.replace(/bg-black dark:bg-\[white\]/g, 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900');
content = content.replace(/bg-\[white\] dark:bg-black/g, 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white');

// 4. Change brutalist fonts to standard fonts
content = content.replace(/font-dotted/g, 'font-sans');
content = content.replace(/font-mono/g, 'font-sans');

// 5. Replace [white] weirdness
content = content.replace(/\[white\]/g, 'white');

fs.writeFileSync('src/App.tsx', content);

let cssContent = fs.readFileSync('src/index.css', 'utf-8');
cssContent = cssContent.replace(/font-mono/g, 'font-sans');
// give it a softer background
cssContent = cssContent.replace(/background-image:.*?;/gs, '');
cssContent = cssContent.replace(/background-size:.*?;/g, '');
cssContent = cssContent.replace(/background-position:.*?;/g, '');
fs.writeFileSync('src/index.css', cssContent);

console.log("Done");
