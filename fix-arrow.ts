import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');
content = content.replace("import { BookOpen, Menu, ListMusic,", "import { BookOpen, Menu, ListMusic, ArrowRight,");
fs.writeFileSync('src/App.tsx', content);
