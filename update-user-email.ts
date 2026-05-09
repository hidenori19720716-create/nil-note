import fs from 'fs';

let bpContent = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf-8'));

bpContent.entities.UserStats.properties.email = { "type": "string" };

fs.writeFileSync('firebase-blueprint.json', JSON.stringify(bpContent, null, 2));

// RULES
let rules = fs.readFileSync('firestore.rules', 'utf-8');

rules = rules.replace(
  /&& \(data\.photoURL == null \|\| data\.photoURL is string\)/,
  "&& (data.photoURL == null || data.photoURL is string)\n        && (data.email == null || data.email is string)"
);

fs.writeFileSync('firestore.rules', rules);
