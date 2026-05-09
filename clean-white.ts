import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// replace [white] with white
content = content.replace(/\[white\]/g, 'white');

// Now, handle the empty state.
// The empty state container is:
// border-4 border-dashed border-black dark:border-white bg-white dark:bg-black shadow-[12px_12px_0_0_#000] dark:shadow-[12px_12px_0_0_white]
// We want to make it look truly empty. No border, no background, no shadow.
// Maybe just: flex-1 flex flex-col items-center justify-center text-center p-8 mt-12

// Find:
content = content.replace(
  /className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 border-4 border-dashed border-black dark:border-white bg-white dark:bg-black shadow-\[12px_12px_0_0_#000\] dark:shadow-\[12px_12px_0_0_white\]"/g,
  'className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 opacity-50"'
);

// We can also simplify the inner icon box inside empty state
content = content.replace(
  /className="w-20 h-20 bg-black dark:bg-white border-4 border-black dark:border-white flex items-center justify-center mb-6 text-white dark:text-black shadow-\[4px_4px_0_0_#000\] dark:shadow-\[4px_4px_0_0_white\]"/g,
  'className="w-20 h-20 flex items-center justify-center mb-6 text-black dark:text-white"'
);


fs.writeFileSync('src/App.tsx', content);
