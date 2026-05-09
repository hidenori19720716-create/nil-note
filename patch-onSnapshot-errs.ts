import fs from 'fs';
let c = fs.readFileSync('src/App.tsx', 'utf8');

c = c.replace(
  `const unsub = onSnapshot(q, snap => {\n       const msgs = snap.docs.map(d => ({id: d.id, ...d.data()}) as DMMessage);\n       setMessages(msgs);\n    });`,
  `const unsub = onSnapshot(q, snap => {\n       const msgs = snap.docs.map(d => ({id: d.id, ...d.data()}) as DMMessage);\n       setMessages(msgs);\n    }, e => { console.error('DM MSG ERROR', e); handleFirestoreError(e, OperationType.LIST, 'conversations_messages'); });`
);

fs.writeFileSync('src/App.tsx', c);
