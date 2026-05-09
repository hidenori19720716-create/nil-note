import fs from 'fs';

let content = fs.readFileSync('firestore.rules', 'utf-8');

// Add isValidActivity
content = content.replace(
  /function isValidPlaylist\(data\) \{/,
  `function isValidActivity(data) {
      return data.keys().hasAll(['userId', 'username', 'type', 'createdAt'])
        && data.userId is string
        && data.username is string
        && data.type is string
        && (data.word == null || data.word is string)
        && (data.difficulty == null || data.difficulty is number)
        && (data.message == null || data.message is string)
        && data.createdAt is number;
    }

    function isValidPlaylist(data) {`
);

// Add activities collection match
content = content.replace(
  /    \/\/ playlists/,
  `    // activities
    match /activities/{activityId} {
      allow get: if isSignedIn();
      allow list: if isSignedIn();
      allow create: if isSignedIn()
        && request.auth.uid == incoming().userId
        && isValidActivity(incoming());
    }
    
    // playlists`
);

fs.writeFileSync('firestore.rules', content);
