'use client';

import ReactMarkdown from 'react-markdown';
import type { Message } from '@/types';
import { SourcesPanel } from './SourcesPanel';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`mb-8 flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex gap-3 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-[#10a37f]' : 'bg-[#2f2f2f]'
        }`}>
          {isUser ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="2" stroke="#10a37f" strokeWidth="2" fill="none" />
              <circle cx="12" cy="6" r="1" fill="#10a37f" />
              <circle cx="18" cy="12" r="1" fill="#10a37f" />
              <circle cx="12" cy="18" r="1" fill="#10a37f" />
              <circle cx="6" cy="12" r="1" fill="#10a37f" />
            </svg>
          )}
        </div>

        {/* Message content */}
        <div className="flex-1">
          {!isUser && (message.steps || message.sources) ? (
            // Assistant message with sources - show tabs
            <SourcesPanel
              steps={message.steps || []}
              sources={message.sources || []}
              content={message.content}
            />
          ) : (
            // Regular message
            <div className="text-sm text-neutral-200">
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                    code: ({ children, className }) => {
                      const isInline = !className;
                      return isInline ? (
                        <code className="bg-[#2f2f2f] px-1.5 py-0.5 rounded text-[#10a37f]">{children}</code>
                      ) : (
                        <code className="block bg-[#1f1f1f] p-3 rounded-lg overflow-x-auto">{children}</code>
                      );
                    },
                    a: ({ href, children }) => (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#10a37f] hover:underline">
                        {children}
                      </a>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
