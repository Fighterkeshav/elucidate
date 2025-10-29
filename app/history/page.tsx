'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Layout/Sidebar';
import { mockRootProps } from '@/data/sciraMockData';
import { getChats, deleteChat } from '@/lib/chat-history';
import { useRouter } from 'next/navigation';

export default function HistoryPage() {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadChats();
  }, []);

  async function loadChats() {
    try {
      const { chats: allChats } = await getChats();
      setChats(allChats);
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(chatId: string) {
    if (!confirm('Delete this chat?')) return;
    
    try {
      await deleteChat(chatId);
      setChats(chats.filter(c => c.id !== chatId));
    } catch (error) {
      console.error('Failed to delete chat:', error);
    }
  }

  return (
    <div className="flex h-screen bg-[#0a0a0a]">
      <Sidebar 
        user={mockRootProps.user}
        recentChats={mockRootProps.recentChats}
      />
      <main className="flex-1 overflow-hidden p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Chat History</h1>
          
          {loading ? (
            <div className="text-neutral-400">Loading...</div>
          ) : chats.length === 0 ? (
            <div className="text-neutral-400">No chats yet. Start a new conversation!</div>
          ) : (
            <div className="space-y-3">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className="bg-[#171717] rounded-lg p-4 hover:bg-[#202020] transition-colors cursor-pointer flex items-center justify-between"
                  onClick={() => router.push(`/chat/${chat.id}`)}
                >
                  <div className="flex-1">
                    <h3 className="text-white font-medium mb-1">{chat.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-neutral-400">
                      {chat.model && <span>{chat.model}</span>}
                      {chat.searchMode && <span className="capitalize">{chat.searchMode}</span>}
                      <span>{new Date(chat.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(chat.id);
                    }}
                    className="px-3 py-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
