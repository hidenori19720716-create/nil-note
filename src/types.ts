export interface Example {
  english: string;
  japanese: string;
}

export interface DictionaryDefinitions {
  cambridge: string;
  oxford: string;
  merriamWebster: string;
}

export interface Word {
  id: string; // Document ID
  word: string;
  meaning: string;
  examples: Example[];
  difficulty: number;
  mastered: boolean;
  definitions?: DictionaryDefinitions;
  createdAt: number;
  updatedAt: number;
  shared?: boolean;
}

export interface Playlist {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  words: Omit<Word, 'mastered' | 'createdAt' | 'updatedAt'>[];
  isPublic: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface UserStats {
  id: string;
  username: string;
  photoURL: string | null;
  email?: string;
  totalUnknownScore: number;
  addedWordsCount: number;
  updatedAt: number;
}

export interface FeedItem {
  id: string;
  type: 'activity' | 'message' | 'add_word';
  userId: string;
  username: string;
  photoURL: string | null;
  text?: string;
  word?: string; // For 'activity' type when someone adds a word
  message?: string;
  difficulty?: number;
  createdAt: number;
  timestamp?: number;
}

export interface GlobalDictItem {
  id: string; // The lowercased word
  word: string;
  meaning: string;
  examples?: Example[];
  definitions?: DictionaryDefinitions;
  difficulty: number;
  discovererId: string;
  discovererName: string;
  createdAt: number;
}

export type Activity = FeedItem;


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
  typing?: Record<string, boolean>;
}

export interface DMMessage {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  createdAt: number;
  read?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'follow' | 'message';
  fromUserId: string;
  read: boolean;
  createdAt: number;
}
