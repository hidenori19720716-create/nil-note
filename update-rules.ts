import fs from 'fs';

let bpContent = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf-8'));

bpContent.entities.Follow = {
  "title": "Follow",
  "description": "Follow relationship",
  "type": "object",
  "properties": {
    "followerId": { "type": "string" },
    "followingId": { "type": "string" },
    "createdAt": { "type": "number" }
  },
  "required": ["followerId", "followingId", "createdAt"]
};

bpContent.entities.Conversation = {
  "title": "Conversation",
  "description": "DM Conversation",
  "type": "object",
  "properties": {
    "participants": { "type": "array", "items": { "type": "string" } },
    "updatedAt": { "type": "number" }
  },
  "required": ["participants", "updatedAt"]
};

bpContent.entities.DMMessage = {
  "title": "DMMessage",
  "description": "DM Message",
  "type": "object",
  "properties": {
    "senderId": { "type": "string" },
    "text": { "type": "string" },
    "createdAt": { "type": "number" }
  },
  "required": ["senderId", "text", "createdAt"]
};

bpContent.entities.Notification = {
  "title": "Notification",
  "description": "User notification",
  "type": "object",
  "properties": {
    "userId": { "type": "string" },
    "type": { "type": "string" },
    "fromUserId": { "type": "string" },
    "read": { "type": "boolean" },
    "createdAt": { "type": "number" }
  },
  "required": ["userId", "type", "fromUserId", "read", "createdAt"]
};

bpContent.firestore["follows/{followId}"] = {
  "schema": { "$ref": "#/entities/Follow" },
  "description": "User follow relationships"
};

bpContent.firestore["conversations/{conversationId}"] = {
  "schema": { "$ref": "#/entities/Conversation" },
  "description": "DM conversations"
};

bpContent.firestore["conversations/{conversationId}/messages/{messageId}"] = {
  "schema": { "$ref": "#/entities/DMMessage" },
  "description": "DM messages"
};

bpContent.firestore["notifications/{notificationId}"] = {
  "schema": { "$ref": "#/entities/Notification" },
  "description": "User notifications"
};

fs.writeFileSync('firebase-blueprint.json', JSON.stringify(bpContent, null, 2));

// RULES
let rules = fs.readFileSync('firestore.rules', 'utf-8');

const validationRules = `
    function isValidFollow(data) {
      return data.keys().hasAll(['followerId', 'followingId', 'createdAt'])
        && data.followerId is string
        && data.followingId is string
        && data.createdAt is number;
    }
    function isValidConversation(data) {
      return data.keys().hasAll(['participants', 'updatedAt'])
        && data.participants is list
        && data.participants.size() == 2
        && data.participants[0] is string
        && data.updatedAt is number;
    }
    function isValidDMMessage(data) {
      return data.keys().hasAll(['senderId', 'text', 'createdAt'])
        && data.senderId is string
        && data.text is string
        && data.createdAt is number;
    }
    function isValidNotification(data) {
      return data.keys().hasAll(['userId', 'type', 'fromUserId', 'read', 'createdAt'])
        && data.userId is string
        && data.type in ['follow', 'message']
        && data.fromUserId is string
        && data.read is bool
        && data.createdAt is number;
    }
`;

rules = rules.replace(/    \/\/ users/, validationRules + '\n    // users');

const matchRules = `
    match /follows/{followId} {
      allow get, list: if isSignedIn();
      allow create: if isSignedIn()
        && request.auth.uid == incoming().followerId
        && isValidFollow(incoming());
      allow update: if false;
      allow delete: if isSignedIn() && request.auth.uid == existing().followerId;
    }

    match /conversations/{conversationId} {
      allow get, list: if isSignedIn() && request.auth.uid in resource.data.participants;
      allow create: if isSignedIn()
        && request.auth.uid in incoming().participants
        && isValidConversation(incoming());
      allow update: if isSignedIn()
        && request.auth.uid in existing().participants
        && incoming().diff(existing()).affectedKeys().hasOnly(['updatedAt'])
        && incoming().updatedAt is number;

      match /messages/{messageId} {
        allow get, list: if isSignedIn() && request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participants;
        allow create: if isSignedIn()
          && request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participants
          && request.auth.uid == incoming().senderId
          && isValidDMMessage(incoming());
      }
    }

    match /notifications/{notificationId} {
      allow get, list: if isSignedIn() && request.auth.uid == resource.data.userId;
      allow create: if isSignedIn()
        && isValidNotification(incoming());
      allow update: if isSignedIn()
        && request.auth.uid == existing().userId
        && incoming().diff(existing()).affectedKeys().hasOnly(['read'])
        && incoming().read is bool;
      allow delete: if isSignedIn() && request.auth.uid == existing().userId;
    }
`;

rules = rules.replace(/  \}\n\}/, matchRules + '\n  }\n}');

fs.writeFileSync('firestore.rules', rules);
