'use client';

import { useEffect } from 'react';
import { Sidebar } from '@/components/Layout/Sidebar';
import { MainContent } from '@/components/MainContent';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { mockRootProps } from '@/data/sciraMockData';

export default function Home() {
  const { setTheme } = useThemeStore();
  const { initialize } = useAuthStore();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' || 'dark';
    setTheme(savedTheme);
    initialize();
  }, [setTheme, initialize]);

  return (
    <div className="flex h-screen bg-[#0a0a0a]">
      <Sidebar 
        user={mockRootProps.user}
        recentChats={mockRootProps.recentChats}
      />
      <main className="flex-1 overflow-hidden">
        <MainContent />
      </main>
    </div>
  );
}
