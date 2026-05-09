import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(
  `onDelete: (id: string, m: boolean, d: number) => void`,
  `onDelete: (w: Word) => void`
);
content = content.replace(
  `onClick={() => onDelete(w.id, w.mastered, w.difficulty)}`,
  `onClick={() => onDelete(w)}`
);
content = content.replace(
  `const handleDeleteWord = async (id: string, mastered: boolean, difficulty: number) => {`,
  `const handleDeleteWord = async (wordToDelete: Word) => {\n    const { id, difficulty, shared } = wordToDelete;`
);

// update handleAddWord
const addWordOld = `const scoreIncrement = wordData.difficulty;`;
const addWordNew = `const scoreIncrement = wordData.shared ? 0 : wordData.difficulty;`;
content = content.replace(addWordOld, addWordNew);

// update handleDeleteWord decrement logic
const delWordOld = `const scoreDecrement = difficulty;`;
const delWordNew = `const scoreDecrement = shared ? 0 : difficulty;`;
content = content.replace(delWordOld, delWordNew);

fs.writeFileSync('src/App.tsx', content);
