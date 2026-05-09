import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// Update GlobalFeedView onAddWord binding
content = content.replace(
  `<GlobalFeedView currentUser={user} onAddWord={handleAddWord} existingWords={words} />`,
  `<GlobalFeedView currentUser={user} onAddWord={(w) => handleAddWord({ ...w, shared: true }, false)} existingWords={words} />`
);

// Update SharedPlaylistView onAddWord binding (in case it is used)
content = content.replace(
  `onAddWord={(w) => handleAddWord(w)}`,
  `onAddWord={(w) => handleAddWord({ ...w, shared: true }, false)}`
);

fs.writeFileSync('src/App.tsx', content);
console.log('App patched for shared attribute');
