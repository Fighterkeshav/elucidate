import { create } from 'zustand';
import type { Message } from '@/types';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  currentChatId: string | null;
  selectedModel: string;
  searchMode: string;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  clearMessages: () => void;
  getMessages: () => Message[];
  setCurrentChatId: (chatId: string | null) => void;
  setSelectedModel: (model: string) => void;
  setSearchMode: (mode: string) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  currentChatId: null,
  selectedModel: 'gemini-2.5-flash',
  searchMode: 'quick',

  setCurrentChatId: (chatId) => {
    set({ currentChatId: chatId });
  },

  setSelectedModel: (model) => {
    set({ selectedModel: model });
  },

  setSearchMode: (mode) => {
    set({ searchMode: mode });
  },

  setIsLoading: (loading) => {
    set({ isLoading: loading });
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setMessages: (messages) => {
    set({ messages });
  },

  clearMessages: () => {
    set({ messages: [] });
  },

  getMessages: () => {
    return get().messages;
  },
}));
