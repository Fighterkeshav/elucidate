'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useChatStore } from '@/stores/chatStore';
import { Sidebar } from '@/components/Layout/Sidebar';
import { MainContent } from '@/components/MainContent';
import { mockRootProps } from '@/data/sciraMockData';

export default function ChatPage() {
  const params = useParams();
  const chatId = params.chatId as string;
  const { setCurrentChatId } = useChatStore();

  useEffect(() => {
    if (chatId) {
      setCurrentChatId(chatId);
      // TODO: Load chat messages from database
    }
  }, [chatId, setCurrentChatId]);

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
