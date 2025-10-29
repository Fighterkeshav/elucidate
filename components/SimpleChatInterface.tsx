'use client';

import { useState, useRef, useEffect } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { WelcomeSection } from './WelcomeSection';
import { SourcesPanel } from './SourcesPanel';
import type { SearchMode, Message } from '@/types';

export function SimpleChatInterface() {
  const { selectedModel, searchMode, setIsLoading } = useChatStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setLocalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allSources, setAllSources] = useState<any[]>([]);
  const [isSourcesPanelOpen, setIsSourcesPanelOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsLoading(isLoading);
  }, [isLoading, setIsLoading]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLocalLoading(true);
    setError(null);

    console.log('🚀 Sending message:', inputValue);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          model: selectedModel,
          searchMode,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let assistantMessage = '';
      let assistantId = Date.now().toString();
      let sources: any[] = [];
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last incomplete line in the buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          
          if (line.startsWith('0:')) {
            // Text chunk - handle escaped characters
            let text = line.substring(2);
            // Remove quotes if present
            if (text.startsWith('"') && text.endsWith('"')) {
              text = text.slice(1, -1);
            }
            // Unescape characters
            text = text
              .replace(/\\n/g, '\n')
              .replace(/\\"/g, '"')
              .replace(/\\\\/g, '\\');
            
            assistantMessage += text;
            
            // Update or add assistant message
            setMessages(prev => {
              const existing = prev.find(m => m.id === assistantId);
              if (existing) {
                return prev.map(m =>
                  m.id === assistantId
                    ? { ...m, content: assistantMessage, sources }
                    : m
                );
              } else {
                return [
                  ...prev,
                  {
                    id: assistantId,
                    role: 'assistant' as const,
                    content: assistantMessage,
                    timestamp: Date.now(),
                    sources,
                  },
                ];
              }
            });
          } else if (line.includes('tool-result') || line.includes('"searches"')) {
            // Try to extract sources from tool results
            try {
              // Try to parse the entire line as JSON
              const jsonMatch = line.match(/\{.*"searches".*\}/);
              if (jsonMatch) {
                const result = JSON.parse(jsonMatch[0]);
                if (result.searches) {
                  result.searches.forEach((search: any) => {
                    if (search.results) {
                      const newSources = search.results.slice(0, 5).map((r: any) => ({
                        url: r.url,
                        title: r.title,
                        snippet: r.content || r.snippet,
                      }));
                      sources.push(...newSources);
                      setAllSources(prev => [...prev, ...newSources]);
                    }
                  });
                }
              }
            } catch (e) {
              console.log('Could not parse sources:', e);
            }
          }
        }
      }

      console.log('✅ Message completed');
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message);
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <>
      <SourcesPanel
        sources={allSources}
        isOpen={isSourcesPanelOpen}
        onToggle={() => setIsSourcesPanelOpen(!isSourcesPanelOpen)}
      />
      
      <div className="flex flex-col h-screen bg-[#0a0a0a]">
        <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <WelcomeSection />
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id}
                message={message as any}
                isLast={index === messages.length - 1}
              />
            ))}
            {isLoading && (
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
                <p className="text-red-400">Error: {error}</p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-[#2f2f2f]">
        <ChatInput
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onSubmit={handleFormSubmit}
          isLoading={isLoading}
          selectedModel={selectedModel}
          onModelChange={(model) => useChatStore.setState({ selectedModel: model })}
          searchMode={searchMode as SearchMode}
          onSearchModeChange={(mode) => useChatStore.setState({ searchMode: mode })}
        />
      </div>
    </div>
    </>
  );
}
