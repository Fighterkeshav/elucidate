// Helper functions for chat history
export async function createChat(title: string, model?: string, searchMode?: string) {
  const response = await fetch('/api/chats', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': getUserId(),
    },
    body: JSON.stringify({ title, model, searchMode }),
  });
  
  if (!response.ok) throw new Error('Failed to create chat');
  return response.json();
}

export async function getChats() {
  const response = await fetch('/api/chats', {
    headers: {
      'x-user-id': getUserId(),
    },
  });
  
  if (!response.ok) throw new Error('Failed to fetch chats');
  return response.json();
}

export async function getChat(chatId: string) {
  const response = await fetch(`/api/chats/${chatId}`, {
    headers: {
      'x-user-id': getUserId(),
    },
  });
  
  if (!response.ok) throw new Error('Failed to fetch chat');
  return response.json();
}

export async function deleteChat(chatId: string) {
  const response = await fetch(`/api/chats/${chatId}`, {
    method: 'DELETE',
    headers: {
      'x-user-id': getUserId(),
    },
  });
  
  if (!response.ok) throw new Error('Failed to delete chat');
  return response.json();
}

export async function updateChatTitle(chatId: string, title: string) {
  const response = await fetch(`/api/chats/${chatId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': getUserId(),
    },
    body: JSON.stringify({ title }),
  });
  
  if (!response.ok) throw new Error('Failed to update chat');
  return response.json();
}

export async function addMessage(
  chatId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  sources?: any[],
  toolCalls?: any[]
) {
  try {
    const response = await fetch(`/api/chats/${chatId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': getUserId(),
      },
      body: JSON.stringify({ role, content, sources, toolCalls }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add message');
    }
    return response.json();
  } catch (error: any) {
    console.error('Error adding message:', error);
    throw error;
  }
}

// Get or create user ID from localStorage
function getUserId(): string {
  if (typeof window === 'undefined') return 'anonymous';
  
  let userId = localStorage.getItem('userId');
  if (!userId) {
    userId = `user_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem('userId', userId);
  }
  return userId;
}

// Generate a title from the first user message
export function generateChatTitle(message: string): string {
  const maxLength = 50;
  const cleaned = message.trim().replace(/\s+/g, ' ');
  
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  
  return cleaned.substring(0, maxLength - 3) + '...';
}
