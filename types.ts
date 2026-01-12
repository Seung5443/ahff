
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface YoutuberInfo {
  id: string;
  channelName: string;
  channelUrl: string;
  description: string;
  subscriberCount: string;
  contentThemes: string[];
  speechStyle: string;
  personality: string;
  memes: string[];
  externalLinks: string[];
  analysisSummary: string;
  chatHistory: ChatMessage[];
}

export interface UserLearningFact {
  id: string;
  youtuberId: string;
  fact: string;
  source: 'USER';
  timestamp: string;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  youtubers: YoutuberInfo[];
  learningFacts: UserLearningFact[];
  selectedYoutuberId: string | null;
}
