'use client';

import { useState } from 'react';
import type { SearchMode } from '@/types';
import { searchModes } from '@/lib/search-modes';

interface SearchModeSelectorProps {
  selectedMode: SearchMode;
  onModeChange: (mode: SearchMode) => void;
}

export function SearchModeSelector({ selectedMode, onModeChange }: SearchModeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentMode = searchModes.find(m => m.id === selectedMode) || searchModes[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-xs text-neutral-300 hover:text-neutral-100 bg-[#1f1f1f] hover:bg-[#2a2a2a] rounded-lg transition-colors border border-[#3f3f3f]"
      >
        <span className="text-base">{currentMode.icon}</span>
        <span>{currentMode.name}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute bottom-full right-0 mb-2 w-80 bg-[#2f2f2f] border border-[#3f3f3f] rounded-lg shadow-xl z-20">
            {searchModes.map(mode => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  onModeChange(mode.id);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 transition-colors border-b border-[#3f3f3f] last:border-b-0 ${
                  mode.id === selectedMode
                    ? 'bg-[#10a37f]/20'
                    : 'hover:bg-[#3f3f3f]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{mode.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-semibold ${
                        mode.id === selectedMode ? 'text-[#10a37f]' : 'text-neutral-200'
                      }`}>
                        {mode.name}
                      </span>
                      {mode.id === 'deep' && (
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-purple-600 text-white rounded">
                          PRO
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 mb-2">{mode.description}</p>
                    <ul className="space-y-1">
                      {mode.features.map((feature, idx) => (
                        <li key={idx} className="text-xs text-neutral-500 flex items-center gap-1.5">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
