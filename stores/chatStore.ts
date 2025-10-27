import { create } from 'zustand';
import type { Message } from '@/types';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  addMessage: (message: Message) => void;
  submitQuery: (query: string, model?: string, searchMode?: string) => Promise<void>;
  clearMessages: () => void;
  getMessages: () => Message[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  submitQuery: async (query: string, model?: string, searchMode?: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: Date.now(),
    };

    set({ isLoading: true });
    get().addMessage(userMessage);

    // Fetch sources in parallel
    let sources: any[] = [];
    let steps: any[] = [];
    
    // Create initial step
    const searchStep = {
      id: '1',
      description: `Exploring ${query}`,
      status: 'searching' as const,
      queries: [{ query, type: 'web' as const }],
    };
    steps.push(searchStep);

    // Fetch sources
    try {
      const sourcesResponse = await fetch('/api/search-sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          numResults: searchMode === 'deep' ? 15 : searchMode === 'pro' ? 8 : 5,
        }),
      });
      
      if (sourcesResponse.ok) {
        const data = await sourcesResponse.json();
        sources = data.sources || [];
        
        // Update step with sources
        searchStep.status = 'reviewing';
        searchStep.sources = sources.slice(0, 5); // Show first 5 in step
      }
    } catch (error) {
      console.error('Failed to fetch sources:', error);
    }

    try {
      // Convert messages to API format (only user messages, not assistant errors)
      const validMessages = get().messages.filter(m => 
        m.role === 'user' || (m.role === 'assistant' && !m.content.includes('No response received'))
      );
      
      const messages = [...validMessages, userMessage].map(m => ({
        role: m.role,
        content: m.content,
      }));

      console.log('Sending request with messages:', messages);

      // Call the chat API with streaming
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          model: model || process.env.NEXT_PUBLIC_DEFAULT_MODEL || 'gemini-2.5-flash',
          searchMode: searchMode || 'quick',
        }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get response');
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      // Handle streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      
      // Mark step as completed
      searchStep.status = 'completed';
      
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        sources,
        steps,
      };
      
      get().addMessage(assistantMessage);

      let buffer = '';
      let chunkCount = 0;
      
      try {
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            console.log('✅ Stream complete. Chunks received:', chunkCount, 'Total length:', assistantContent.length);
            break;
          }

          chunkCount++;
          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;
          
          console.log(`📦 Chunk ${chunkCount}:`, chunk.substring(0, 200));
          
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim()) continue;
            
            console.log('📄 Processing line:', line.substring(0, 150));
            
            // Parse Vercel AI SDK stream format
            try {
              // Check for error messages (3:"error")
              if (line.startsWith('3:')) {
                const jsonStr = line.slice(2);
                const errorMsg = JSON.parse(jsonStr);
                console.error('❌ Stream error:', errorMsg);
                throw new Error(errorMsg);
              }
              
              // Format 1: 0:"text" (simple string)
              if (line.startsWith('0:')) {
                const jsonStr = line.slice(2);
                const data = JSON.parse(jsonStr);
                
                if (typeof data === 'string') {
                  assistantContent += data;
                  console.log('✓ Text chunk (string):', data.substring(0, 50));
                  
                  set((state) => ({
                    messages: state.messages.map((m, idx) =>
                      idx === state.messages.length - 1
                        ? { ...m, content: assistantContent }
                        : m
                    ),
                  }));
                }
                // Format 2: 0:{"type":"text-delta","textDelta":"text"}
                else if (data.type === 'text-delta' && data.textDelta) {
                  assistantContent += data.textDelta;
                  console.log('✓ Text delta:', data.textDelta.substring(0, 50));
                  
                  set((state) => ({
                    messages: state.messages.map((m, idx) =>
                      idx === state.messages.length - 1
                        ? { ...m, content: assistantContent }
                        : m
                    ),
                  }));
                }
                // Format 3: Other data types
                else {
                  console.log('ℹ️ Other data:', data);
                }
              }
              // Format 4: Plain JSON without prefix
              else if (line.startsWith('{')) {
                const data = JSON.parse(line);
                if (data.type === 'text-delta' && data.textDelta) {
                  assistantContent += data.textDelta;
                  console.log('✓ Text delta (no prefix):', data.textDelta.substring(0, 50));
                  
                  set((state) => ({
                    messages: state.messages.map((m, idx) =>
                      idx === state.messages.length - 1
                        ? { ...m, content: assistantContent }
                        : m
                    ),
                  }));
                }
              }
              // Format 5: data: prefix (SSE format)
              else if (line.startsWith('data: ')) {
                const jsonStr = line.slice(6);
                if (jsonStr !== '[DONE]') {
                  const data = JSON.parse(jsonStr);
                  if (data.choices?.[0]?.delta?.content) {
                    assistantContent += data.choices[0].delta.content;
                    console.log('✓ SSE content:', data.choices[0].delta.content.substring(0, 50));
                    
                    set((state) => ({
                      messages: state.messages.map((m, idx) =>
                        idx === state.messages.length - 1
                          ? { ...m, content: assistantContent }
                          : m
                      ),
                    }));
                  }
                }
              }
            } catch (e) {
              console.warn('⚠️ Parse error for line:', line.substring(0, 100), e);
            }
          }
        }
      } catch (streamError) {
        console.error('❌ Stream reading error:', streamError);
        throw streamError;
      }
      
      // If no content was streamed, show error
      if (!assistantContent) {
        console.error('❌ No content received from stream');
        set((state) => ({
          messages: state.messages.map((m, idx) =>
            idx === state.messages.length - 1
              ? { ...m, content: 'No response received. The API returned empty content. Please try again.' }
              : m
          ),
        }));
      } else {
        console.log('✅ Successfully received:', assistantContent.length, 'characters');
      }
    } catch (error: any) {
      console.error('❌ Failed to submit query:', error);
      
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error?.message || 'Unknown error'}. Please check your API keys in .env.local and try again.`,
        timestamp: Date.now(),
      };
      get().addMessage(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  clearMessages: () => {
    set({ messages: [] });
  },

  getMessages: () => {
    return get().messages;
  },
}));
