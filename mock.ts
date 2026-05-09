import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, writeBatch } from 'firebase/firestore';
import fs from 'fs';

const rawConfig = fs.readFileSync('firebase-applet-config.json', 'utf8');
const config = JSON.parse(rawConfig);

const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function mock() {
   const fakeUserId = "mockuser123_fakeid";
   const batch = writeBatch(db);

   // Add to users for leaderboard
   const userRef = doc(db, 'users', fakeUserId);
   batch.set(userRef, {
      username: 'Alice Voyager',
      email: 'alice@example.com',
      totalUnknownScore: 120,
      addedWordsCount: 15,
      updatedAt: Date.now()
   });

   await batch.commit();
}

mock().then(() => {
   console.log('Mock user added to leaderboard!');
   process.exit(0);
}).catch(console.error);
