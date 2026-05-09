import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Header z-index
content = content.replace(/z-20 flex flex-col/g, 'z-50 flex flex-col');

// Sub unsubscribe for activities
content = content.replace(
  /return \(\) => \{\n      unsubscribe\(\);\n      unsubWords\(\);\n      unsubPlaylists\(\);\n      if \(unsubUser\) unsubUser\(\);\n    \}/,
  `return () => {
      unsubscribe();
      unsubWords();
      unsubPlaylists();
      if (typeof unsubActivities !== 'undefined') unsubActivities();
      if (unsubUser) unsubUser();
    }`
);

fs.writeFileSync('src/App.tsx', content);
