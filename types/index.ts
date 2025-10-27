export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  steps?: AssistantStep[];
  timestamp: number;
  searchMode?: 'quick' | 'pro' | 'deep';
}

export interface Source {
  title: string;
  url: string;
  snippet?: string;
  domain: string;
  favicon?: string;
}

export interface SearchQuery {
  query: string;
  type: 'web' | 'academic' | 'reddit' | 'youtube' | 'news';
}

export interface AssistantStep {
  id: string;
  description: string;
  status: 'searching' | 'reviewing' | 'completed';
  queries?: SearchQuery[];
  sources?: Source[];
}

export interface QueryResponse {
  message_id: string;
  response: string;
  sources: Source[];
  model: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
  };
}

export interface HistoryItem {
  id: string;
  query: string;
  response: string;
  sources: Source[];
  timestamp: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  createdAt?: number;
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export type SearchMode = 'quick' | 'pro' | 'deep';

export interface SearchModeConfig {
  id: SearchMode;
  name: string;
  description: string;
  icon: string;
  features: string[];
}
