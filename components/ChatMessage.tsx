'use client';

import { Message } from '@ai-sdk/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  message: Message;
  isLast: boolean;
}

export function ChatMessage({ message, isLast }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start space-x-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-[#2f2f2f] flex items-center justify-center flex-shrink-0">
          <span className="text-sm">🤖</span>
        </div>
      )}
      
      <div className={`flex-1 ${isUser ? 'flex justify-end' : ''}`}>
        <div
          className={`rounded-lg p-4 ${
            isUser
              ? 'bg-[#2f2f2f] text-white max-w-[80%]'
              : 'bg-transparent text-[#e0e0e0] w-full'
          }`}
        >
          {/* Render tool calls */}
          {message.toolInvocations && message.toolInvocations.length > 0 && (
            <div className="mb-4 space-y-2">
              {message.toolInvocations.map((tool, index) => (
                <div
                  key={index}
                  className="bg-[#1a1a1a] border border-[#2f2f2f] rounded-lg p-3"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-blue-400">🔍</span>
                    <span className="text-sm font-medium text-blue-400">
                      {tool.toolName === 'web_search' && 'Searching the web...'}
                      {tool.toolName === 'retrieve' && 'Retrieving content...'}
                    </span>
                  </div>
                  
                  {tool.state === 'result' && tool.result && (
                    <div className="text-xs text-[#888] mt-2">
                      {tool.toolName === 'web_search' && tool.result.searches && (
                        <div className="space-y-2">
                          {tool.result.searches.map((search: any, idx: number) => (
                            <div key={idx}>
                              <div className="font-medium text-[#aaa]">
                                Query: {search.query}
                              </div>
                              <div className="text-[#666]">
                                Found {search.results?.length || 0} results
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {tool.toolName === 'retrieve' && tool.result.results && (
                        <div>Retrieved {tool.result.results.length} URLs</div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Render message content */}
          <div className="prose prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ node, ...props }) => (
                  <a
                    {...props}
                    className="text-blue-400 hover:text-blue-300 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ),
                code: ({ node, inline, ...props }: any) =>
                  inline ? (
                    <code
                      {...props}
                      className="bg-[#1a1a1a] px-1.5 py-0.5 rounded text-sm font-mono"
                    />
                  ) : (
                    <code
                      {...props}
                      className="block bg-[#1a1a1a] p-4 rounded-lg overflow-x-auto font-mono text-sm"
                    />
                  ),
                p: ({ node, ...props }) => (
                  <p {...props} className="mb-4 last:mb-0 leading-relaxed" />
                ),
                ul: ({ node, ...props }) => (
                  <ul {...props} className="list-disc list-inside mb-4 space-y-2" />
                ),
                ol: ({ node, ...props }) => (
                  <ol {...props} className="list-decimal list-inside mb-4 space-y-2" />
                ),
                li: ({ node, ...props }) => (
                  <li {...props} className="leading-relaxed" />
                ),
                h1: ({ node, ...props }) => (
                  <h1 {...props} className="text-2xl font-bold mb-4 mt-6" />
                ),
                h2: ({ node, ...props }) => (
                  <h2 {...props} className="text-xl font-bold mb-3 mt-5" />
                ),
                h3: ({ node, ...props }) => (
                  <h3 {...props} className="text-lg font-bold mb-2 mt-4" />
                ),
                strong: ({ node, ...props }) => (
                  <strong {...props} className="font-bold text-white" />
                ),
                blockquote: ({ node, ...props }) => (
                  <blockquote
                    {...props}
                    className="border-l-4 border-blue-500 pl-4 italic my-4"
                  />
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Show sources if available */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#2f2f2f]">
              <div className="text-sm font-medium text-[#aaa] mb-2">Sources:</div>
              <div className="space-y-2">
                {message.sources.map((source: any, idx: number) => (
                  <a
                    key={idx}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-2 bg-[#1a1a1a] rounded hover:bg-[#252525] transition-colors"
                  >
                    <div className="text-sm text-blue-400 hover:text-blue-300">
                      {source.title || source.url}
                    </div>
                    {source.snippet && (
                      <div className="text-xs text-[#888] mt-1 line-clamp-2">
                        {source.snippet}
                      </div>
                    )}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-[#2f2f2f] flex items-center justify-center flex-shrink-0">
          <span className="text-sm">👤</span>
        </div>
      )}
    </div>
  );
}
