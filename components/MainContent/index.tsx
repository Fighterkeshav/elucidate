'use client';

import { useState } from 'react';
import { ChatContainer } from '../ChatContainer';
import { ChatInput } from '../ChatInput';
import { WelcomeSection } from '../WelcomeSection';
import { useChatStore } from '@/stores/chatStore';
import type { SearchMode } from '@/types';
import { getModelForSearchMode } from '@/lib/search-modes';

export function MainContent() {
  const { messages, submitQuery, isLoading } = useChatStore();
  const [searchMode, setSearchMode] = useState<SearchMode>('quick');
  const [selectedModel, setSelectedModel] = useState<string>(
    process.env.NEXT_PUBLIC_DEFAULT_MODEL || 'gemini-2.5-flash'
  );

  const handleSearchModeChange = (mode: SearchMode) => {
    setSearchMode(mode);
    // Auto-select best model for the search mode
    const recommendedModel = getModelForSearchMode(mode);
    setSelectedModel(recommendedModel);
  };

  const handleSubmit = async (query: string, mode: SearchMode) => {
    console.log('Submitting query with mode:', mode, 'model:', selectedModel);
    await submitQuery(query, selectedModel, mode);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a]">
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <WelcomeSection />
        ) : (
          <ChatContainer />
        )}
      </div>
      <ChatInput 
        onSubmit={handleSubmit} 
        isLoading={isLoading}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        searchMode={searchMode}
        onSearchModeChange={handleSearchModeChange}
      />
    </div>
  );
}
