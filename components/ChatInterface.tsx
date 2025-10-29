'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { WelcomeSection } from './WelcomeSection';
import type { SearchMode } from '@/types';
import { getModelForSearchMode } from '@/lib/search-modes';

export function ChatInterface() {
  const { selectedModel, searchMode, setIsLoading } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');

  const chatResult = useChat({
    api: '/api/chat',
    body: {
      model: selectedModel,
      searchMode,
    },
    onFinish: () => {
      console.log('✅ Message completed in frontend');
      setIsLoading(false);
    },
    onError: (error) => {
      console.error('❌ Chat error in frontend:', error);
      setIsLoading(false);
    },
  });

  console.log('useChat result keys:', Object.keys(chatResult));
  console.log('useChat messages count:', chatResult.messages?.length);
  console.log('useChat isLoading:', chatResult.isLoading);
  
  const { messages, isLoading, error } = chatResult;
  const append = (chatResult as any).append || (chatResult as any).sendMessage;
  
  console.log('append function exists?', typeof append);
  console.log('messages:', messages);

  // Update loading state
  useEffect(() => {
    setIsLoading(isLoading);
  }, [isLoading, setIsLoading]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    
    console.log('🚀 NEW ChatInterface - Submitting message:', inputValue);
    console.log('🔍 Using API: /api/search');
    console.log('📦 Model:', selectedModel);
    console.log('🎯 Search mode:', searchMode);
    setIsLoading(true);
    
    // Try to use append if available, otherwise make direct API call
    if (append && typeof append === 'function') {
      console.log('✅ Using append method');
      append({
        role: 'user',
        content: inputValue,
      });
    } else {
      console.warn('⚠️ append not available, using fallback API call');
      // Fallback: make direct API call
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              ...messages,
              { role: 'user', content: inputValue }
            ],
            model: selectedModel,
            searchMode,
          }),
        });
        
        if (!response.ok) throw new Error('Failed to send message');
        
        // Handle streaming response
        const reader = response.body?.getReader();
        if (!reader) throw new Error('No reader available');
        
        const decoder = new TextDecoder();
        let done = false;
        
        while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;
          if (value) {
            const chunk = decoder.decode(value);
            console.log('Received chunk:', chunk);
          }
        }
      } catch (error) {
        console.error('Error sending message:', error);
        setIsLoading(false);
      }
    }
    
    setInputValue('');
  };

  const handleInputChangeWrapper = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a]">
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <WelcomeSection />
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id}
                message={message}
                isLast={index === messages.length - 1}
              />
            ))}
            {isLoading && messages[messages.length - 1]?.role === 'user' && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-full bg-[#2f2f2f] flex items-center justify-center">
                  <span className="text-sm">🤖</span>
                </div>
                <div className="flex-1">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 rounded-full bg-[#666] animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-[#666] animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-[#666] animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                <p className="text-red-400">Error: {error.message}</p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      
      <div className="border-t border-[#2f2f2f]">
        <ChatInput
          value={inputValue}
          onChange={handleInputChangeWrapper}
          onSubmit={handleFormSubmit}
          isLoading={isLoading}
          selectedModel={selectedModel}
          onModelChange={(model) => useChatStore.setState({ selectedModel: model })}
          searchMode={searchMode as SearchMode}
          onSearchModeChange={(mode) => useChatStore.setState({ searchMode: mode })}
        />
      </div>
    </div>
  );
}
