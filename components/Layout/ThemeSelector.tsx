'use client';

import { useState } from 'react';
import { MonitorIcon, SunIcon, MoonIcon } from '../icons';

type Theme = 'system' | 'light' | 'dark';

export function ThemeSelector() {
  const [selectedTheme, setSelectedTheme] = useState<Theme>('system');

  const themes: { value: Theme; icon: typeof MonitorIcon; label: string }[] = [
    { value: 'system', icon: MonitorIcon, label: 'System' },
    { value: 'light', icon: SunIcon, label: 'Light' },
    { value: 'dark', icon: MoonIcon, label: 'Dark' },
  ];

  return (
    <div className="px-3 py-4 border-t border-white/10">
      <div className="text-xs text-neutral-500 mb-2">Theme</div>
      <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
        {themes.map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            onClick={() => setSelectedTheme(value)}
            className={`flex-1 flex items-center justify-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${
              selectedTheme === value
                ? 'bg-white/10 text-neutral-100'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Icon width={14} height={14} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}