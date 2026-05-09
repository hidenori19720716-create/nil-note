import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add activity collection to addWord
content = content.replace(
  /batch\.set\(newWordRef, newWord\);/,
  `batch.set(newWordRef, newWord);
      
      const activityRef = doc(collection(db, 'activities'));
      batch.set(activityRef, {
        userId: user.uid,
        username: user.displayName || 'Unknown',
        type: 'add_word',
        word: wordData.word,
        difficulty: wordData.difficulty,
        createdAt: Date.now()
      });`
);

fs.writeFileSync('src/App.tsx', content);
