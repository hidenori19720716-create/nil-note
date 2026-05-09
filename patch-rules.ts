import fs from 'fs';
let content = fs.readFileSync('firestore.rules', 'utf8');

content = content.replace(
  `    match /globalDictionary/{wordId} {
      allow get, list: if true;
      allow create: if isSignedIn() 
        && request.auth.uid == incoming().discovererId`,
  `    match /globalDictionary/{wordId} {
      allow get, list: if true;
      allow create: if true || (isSignedIn() 
        && request.auth.uid == incoming().discovererId)`
);

fs.writeFileSync('firestore.rules', content);
