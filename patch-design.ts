import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Use monospaced font everywhere by replacing font-sans with font-mono
content = content.replace(/font-sans/g, 'font-mono');

// Replace standard soft rounded cards with brutalist hard borders and solid shadows
// Normal card
content = content.replace(
  /bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white\/10 p-6 shadow-lg/g,
  'bg-white dark:bg-black border-4 border-black dark:border-white rounded-none p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]'
);
content = content.replace(
  /bg-white dark:bg-black border rounded-2xl border-neutral-200 dark:border-white\/10 p-4 shadow-lg/g,
  'bg-white dark:bg-black border-4 border-black dark:border-white rounded-none p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]'
);

// Buttons
content = content.replace(
  /rounded-full/g,
  'rounded-none border-2 border-black dark:border-white'
);

content = content.replace(
  /rounded-2xl/g,
  'rounded-none border-2 border-black dark:border-white'
);

content = content.replace(
  /rounded-xl/g,
  'rounded-none border-2 border-black dark:border-white'
);

content = content.replace(
  /border border-neutral-200 dark:border-white\/10/g,
  'border-2 border-black dark:border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]'
);

// Extra borders for layout
content = content.replace(
  /border-b border-neutral-200/g,
  'border-b-4 border-black'
);

content = content.replace(
  /border-b border-black dark:border-white pb-1/g,
  'border-b-4 border-black dark:border-white pb-1 border-dashed'
);

fs.writeFileSync('src/App.tsx', content);
