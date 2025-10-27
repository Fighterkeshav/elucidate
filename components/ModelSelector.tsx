'use client';

import { useState, useEffect } from 'react';
import type { AIProvider } from '@/lib/ai-providers';

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
}

export function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        setProviders(data.providers);
        if (!selectedModel && data.defaultModel) {
          onModelChange(data.defaultModel);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const selectedModelInfo = providers
    .flatMap(p => p.models)
    .find(m => m.id === selectedModel);

  if (loading) {
    return (
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Loading models...
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <span className="text-gray-700 dark:text-gray-300">
          {selectedModelInfo?.name || 'Select Model'}
        </span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-20 max-h-96 overflow-y-auto">
            {providers.map(provider => (
              <div key={provider.id} className="p-2">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase flex items-center justify-between">
                  {provider.name}
                  {!provider.enabled && (
                    <span className="text-xs text-red-500">(Not configured)</span>
                  )}
                </div>
                {provider.models.map(model => (
                  <button
                    key={model.id}
                    onClick={() => {
                      if (provider.enabled) {
                        onModelChange(model.id);
                        setIsOpen(false);
                      }
                    }}
                    disabled={!provider.enabled}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                      model.id === selectedModel
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                        : provider.enabled
                        ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100'
                        : 'opacity-50 cursor-not-allowed text-gray-500 dark:text-gray-500'
                    }`}
                  >
                    <div className="font-medium">{model.name}</div>
                    {model.description && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {model.description}
                      </div>
                    )}
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      Context: {(model.contextWindow / 1000).toFixed(0)}K tokens
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
