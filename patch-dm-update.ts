import fs from 'fs';
let c = fs.readFileSync('firestore.rules', 'utf8');
c = c.replace(
  `&& incoming().diff(existing()).affectedKeys().hasOnly(['updatedAt'])`,
  `&& incoming().diff(existing()).affectedKeys().hasAny(['updatedAt', 'participants'])`
);
fs.writeFileSync('firestore.rules', c);
