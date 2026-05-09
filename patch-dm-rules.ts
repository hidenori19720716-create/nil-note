import fs from 'fs';
let content = fs.readFileSync('firestore.rules', 'utf8');

content = content.replace(
  `    function isValidDMMessage(data) {
      return data.keys().hasAll(['senderId', 'text', 'createdAt'])
        && data.senderId is string
        && data.text is string
        && data.createdAt is number;
    }`,
  `    function isValidDMMessage(data) {
      return data.keys().hasAll(['senderId', 'createdAt'])
        && data.senderId is string
        && (!('text' in data) || data.text is string)
        && (!('imageUrl' in data) || data.imageUrl is string)
        && data.createdAt is number;
    }`
);

fs.writeFileSync('firestore.rules', content);
