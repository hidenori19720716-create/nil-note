import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(
  /import { BookOpen/,
  `import { MessageSquare, BookOpen`
);

fs.writeFileSync('src/App.tsx', content);
