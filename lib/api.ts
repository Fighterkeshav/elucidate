import type { AuthResponse, QueryResponse, HistoryItem } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
    throw new Error(error.error?.message || 'Request failed');
  }

  return response.json();
}

export const api = {
  auth: {
    register: async (email: string, password: string): Promise<AuthResponse> => {
      return fetchWithAuth('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    },
    login: async (email: string, password: string): Promise<AuthResponse> => {
      return fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    },
  },
  query: {
    submit: async (query: string, model?: string): Promise<QueryResponse> => {
      return fetchWithAuth('/query', {
        method: 'POST',
        body: JSON.stringify({ query, model }),
      });
    },
    getHistory: async (): Promise<HistoryItem[]> => {
      const data = await fetchWithAuth('/history');
      return data.history || [];
    },
  },
  favorites: {
    toggle: async (messageId: string, query: string, response: string, sources: any[]): Promise<void> => {
      await fetchWithAuth('/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({
          message_id: messageId,
          query,
          response,
          sources,
        }),
      });
    },
    get: async (): Promise<any[]> => {
      const data = await fetchWithAuth('/favorites');
      return data.favorites || [];
    },
  },
};
