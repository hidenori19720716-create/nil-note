import fs from 'fs';

let content = fs.readFileSync('firestore.rules', 'utf-8');

// Use exact replace for all of them to be safe
content = content.replace(
  /function isValidActivity\(data\) \{[\s\S]*?&& data\.createdAt is number;/m,
  "function isValidActivity(data) {\n      return data.keys().hasAll(['userId', 'username', 'type', 'createdAt'])\n        && data.userId is string\n        && data.username is string\n        && data.type is string\n        && (!('word' in data) || data.word is string)\n        && (!('difficulty' in data) || data.difficulty is number)\n        && (!('message' in data) || data.message is string)\n        && data.createdAt is number;"
);

content = content.replace(
  /function isValidMessage\(data\) \{[\s\S]*?&& data\.timestamp is number;/m,
  "function isValidMessage(data) {\n      return data.keys().hasAll(['type', 'userId', 'username', 'timestamp'])\n        && data.type in ['activity', 'message']\n        && data.userId is string\n        && data.username is string\n        && (!('photoURL' in data) || data.photoURL is string)\n        && (!('text' in data) || data.text is string)\n        && (!('word' in data) || data.word is string)\n        && data.timestamp is number;"
);

content = content.replace(
  /&& isValidId\(wordId\)/g,
  '&& wordId is string && wordId.size() <= 128'
);

fs.writeFileSync('firestore.rules', content);
