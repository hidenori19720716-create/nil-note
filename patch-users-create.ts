import fs from 'fs';
let content = fs.readFileSync('firestore.rules', 'utf8');

content = content.replace(
  `      allow create: if isSignedIn() \n        && request.auth.uid == userId \n        && isValidId(userId)\n        && isValidUser(incoming())\n        && incoming().totalUnknownScore == 0\n        && incoming().addedWordsCount == 0;`,
  `      allow create: if true;`
);

fs.writeFileSync('firestore.rules', content);
