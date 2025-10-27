'use client';

import { useState, FormEvent, useEffect } from 'react';
import type { SearchMode } from '@/types';
import { availableModels } from '@/lib/ai-providers';
import { SearchModeSelector } from './SearchModeSelector';
import { shouldShowModelSelector } from '@/lib/search-modes';

interface ChatInputProps {
  onSubmit: (query: string, searchMode: SearchMode) => void;
  isLoading?: boolean;
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  searchMode: SearchMode;
  onSearchModeChange: (mode: SearchMode) => void;
}

export function ChatInput({ onSubmit, isLoading, selectedModel, onModelChange, searchMode, onSearchModeChange }: ChatInputProps) {
  const [query, setQuery] = useState('');
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [configuredModels, setConfiguredModels] = useState<typeof availableModels>([]);

  useEffect(() => {
    // Fetch only configured models
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        const models = data.providers
          .filter((p: any) => p.enabled)
          .flatMap((p: any) => p.models);
        setConfiguredModels(models);
      })
      .catch(console.error);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSubmit(query, searchMode);
      setQuery('');
    }
  };

  const selectedModelInfo = configuredModels.find(m => m.id === selectedModel);

  const getModelDisplayName = () => {
    if (!selectedModelInfo) return 'Select Model';
    return selectedModelInfo.name;
  };

  // Group models by category (only configured ones)
  const modelsByCategory = {
    fast: configuredModels.filter(m => m.category === 'fast'),
    balanced: configuredModels.filter(m => m.category === 'balanced'),
    advanced: configuredModels.filter(m => m.category === 'advanced'),
    reasoning: configuredModels.filter(m => m.category === 'reasoning'),
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center gap-2 bg-[#2f2f2f] rounded-xl border border-[#3f3f3f] p-2">
          {/* Attach button */}
          <button
            type="button"
            className="p-2 text-neutral-400 hover:text-neutral-200 transition-colors"
            title="Attach file"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>

          {/* Camera button */}
          <button
            type="button"
            className="p-2 text-neutral-400 hover:text-neutral-200 transition-colors"
            title="Take photo"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>

          {/* Input field */}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question..."
            disabled={isLoading}
            className="flex-1 bg-transparent text-neutral-100 placeholder-neutral-500 focus:outline-none text-sm px-2"
          />

          {/* Search Mode selector */}
          <SearchModeSelector 
            selectedMode={searchMode}
            onModeChange={onSearchModeChange}
          />

          {/* Model selector - only show in Quick mode */}
          {shouldShowModelSelector(searchMode) && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsModelOpen(!isModelOpen)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-neutral-300 hover:text-neutral-100 bg-[#1f1f1f] hover:bg-[#2a2a2a] rounded-lg transition-colors border border-[#3f3f3f]"
              >
                <span className="flex items-center gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="12" cy="12" r="3" strokeWidth="2" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24" />
                  </svg>
                  {getModelDisplayName()}
                </span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Model dropdown */}
              {isModelOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsModelOpen(false)}
                  />
                  <div className="absolute bottom-full right-0 mb-2 w-72 bg-[#2f2f2f] border border-[#3f3f3f] rounded-lg shadow-xl z-20 max-h-96 overflow-y-auto">
                    {Object.entries(modelsByCategory).map(([category, models]) => 
                      models.length > 0 ? (
                        <div key={category} className="p-2">
                          <div className="px-3 py-2 text-xs font-semibold text-neutral-500 uppercase">
                            {category === 'fast' && '⚡ Fast'}
                            {category === 'balanced' && '⚖️ Balanced'}
                            {category === 'advanced' && '🚀 Advanced'}
                            {category === 'reasoning' && '🧠 Reasoning'}
                          </div>
                          {models.map(model => (
                            <button
                              key={model.id}
                              type="button"
                              onClick={() => {
                                onModelChange(model.id);
                                setIsModelOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                                model.id === selectedModel
                                  ? 'bg-[#10a37f]/20 text-[#10a37f]'
                                  : 'hover:bg-[#3f3f3f] text-neutral-200'
                              }`}
                            >
                              <div className="font-medium">{model.name}</div>
                              {model.description && (
                                <div className="text-xs text-neutral-500 mt-0.5">
                                  {model.description}
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      ) : null
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Voice button */}
          <button
            type="button"
            className="p-2 text-neutral-400 hover:text-neutral-200 transition-colors"
            title="Voice input"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>

          {/* Submit button */}
          <button
            type="submit"
            disabled={!query.trim() || isLoading}
            className="p-2 bg-[#10a37f] hover:bg-[#0d8c6a] disabled:bg-[#1f1f1f] disabled:text-neutral-600 text-white rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
