import fs from 'fs';
let content = fs.readFileSync('firestore.rules', 'utf8');

content = content.replace(
  `    match /users/{userId} {
      allow get: if true;
      allow list: if true;
      
      allow create: if true;
        
      allow update: if true
        && isValidId(userId)
        && isValidUser(incoming());
    }`,
  `    match /users/{userId} {
      allow get: if isSignedIn() && isValidId(userId);
      allow list: if isSignedIn();
      
      allow create: if isSignedIn() 
        && request.auth.uid == userId 
        && isValidId(userId)
        && isValidUser(incoming())
        && incoming().totalUnknownScore == 0
        && incoming().addedWordsCount == 0;
        
      allow update: if isSignedIn()
        && request.auth.uid == userId
        && isValidId(userId)
        && isValidUser(incoming());
    }`
);

fs.writeFileSync('firestore.rules', content);
