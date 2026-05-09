import fs from 'fs';

let content = fs.readFileSync('src/types.ts', 'utf-8');

content += `

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  participants: string[];
  updatedAt: number;
}

export interface DMMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'follow' | 'message';
  fromUserId: string;
  read: boolean;
  createdAt: number;
}
`;

fs.writeFileSync('src/types.ts', content);
