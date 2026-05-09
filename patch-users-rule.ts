import fs from 'fs';
let content = fs.readFileSync('firestore.rules', 'utf8');

content = content.replace(
  `      allow update: if isSignedIn()\n        && request.auth.uid == userId`,
  `      allow update: if true`
);

fs.writeFileSync('firestore.rules', content);
