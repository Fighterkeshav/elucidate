'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface SearchQuery {
  query: string;
  type: 'web' | 'academic' | 'reddit' | 'youtube' | 'news';
}

interface Source {
  title: string;
  url: string;
  domain: string;
  favicon?: string;
}

interface AssistantStep {
  id: string;
  description: string;
  status: 'searching' | 'reviewing' | 'completed';
  queries?: SearchQuery[];
  sources?: Source[];
}

interface SourcesPanelProps {
  steps: AssistantStep[];
  sources: Source[];
  content?: string;
}

export function SourcesPanel({ steps, sources, content }: SourcesPanelProps) {
  const [activeTab, setActiveTab] = useState<'answer' | 'sources'>('answer');

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="flex gap-4 border-b border-[#3f3f3f] mb-4">
        <button
          onClick={() => setActiveTab('answer')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            activeTab === 'answer'
              ? 'text-[#10a37f]'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          🤖 Answer
          {activeTab === 'answer' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10a37f]" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('sources')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            activeTab === 'sources'
              ? 'text-[#10a37f]'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          📚 Sources
          {activeTab === 'sources' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#10a37f]" />
          )}
        </button>
      </div>

      {/* Answer Tab Content */}
      {activeTab === 'answer' && content && (
        <div className="prose prose-invert prose-sm max-w-none">
          <ReactMarkdown
            components={{
              h1: ({ children }) => <h1 className="text-2xl font-bold text-neutral-100 mb-4 mt-6">{children}</h1>,
              h2: ({ children }) => <h2 className="text-xl font-bold text-neutral-100 mb-3 mt-5">{children}</h2>,
              h3: ({ children }) => <h3 className="text-lg font-semibold text-neutral-200 mb-2 mt-4">{children}</h3>,
              p: ({ children }) => <p className="text-neutral-300 mb-3 leading-relaxed">{children}</p>,
              ul: ({ children }) => <ul className="list-disc list-inside space-y-2 mb-4 text-neutral-300">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside space-y-2 mb-4 text-neutral-300">{children}</ol>,
              li: ({ children }) => <li className="ml-4">{children}</li>,
              strong: ({ children }) => <strong className="font-semibold text-neutral-100">{children}</strong>,
              em: ({ children }) => <em className="italic text-neutral-300">{children}</em>,
              code: ({ children, className }) => {
                const isInline = !className;
                return isInline ? (
                  <code className="bg-[#2f2f2f] px-1.5 py-0.5 rounded text-[#10a37f] text-sm font-mono">{children}</code>
                ) : (
                  <code className="block bg-[#1f1f1f] p-4 rounded-lg overflow-x-auto text-sm font-mono">{children}</code>
                );
              },
              a: ({ href, children }) => (
                <a 
                  href={href} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#10a37f] hover:text-[#0d8c6a] underline transition-colors"
                >
                  {children}
                </a>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-[#10a37f] pl-4 italic text-neutral-400 my-4">
                  {children}
                </blockquote>
              ),
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
      )}

      {/* Sources Tab Content */}
      {activeTab === 'sources' && (
        <div className="space-y-6">
          {/* Assistant Steps */}
          {steps.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-neutral-300 mb-3">
                Assistant steps
              </h3>
              <div className="space-y-4">
                {steps.map((step) => (
                  <div key={step.id} className="space-y-2">
                    {/* Step Description */}
                    <div className="flex items-start gap-2">
                      <div className="mt-1">
                        {step.status === 'searching' && (
                          <div className="w-4 h-4 border-2 border-[#10a37f] border-t-transparent rounded-full animate-spin" />
                        )}
                        {step.status === 'reviewing' && (
                          <div className="w-4 h-4 bg-blue-500 rounded-full" />
                        )}
                        {step.status === 'completed' && (
                          <div className="w-4 h-4 bg-[#10a37f] rounded-full" />
                        )}
                      </div>
                      <p className="text-sm text-neutral-300">{step.description}</p>
                    </div>

                    {/* Search Queries */}
                    {step.queries && step.queries.length > 0 && (
                      <div className="ml-6 space-y-2">
                        <p className="text-xs text-neutral-500 font-medium">Searching</p>
                        {step.queries.map((query, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 text-xs text-neutral-400 bg-[#1f1f1f] px-3 py-2 rounded-lg"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                            >
                              <circle cx="11" cy="11" r="8" strokeWidth="2" />
                              <path d="m21 21-4.35-4.35" strokeWidth="2" />
                            </svg>
                            <span>{query.query}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sources Being Reviewed */}
                    {step.sources && step.sources.length > 0 && (
                      <div className="ml-6 space-y-2">
                        <p className="text-xs text-neutral-500 font-medium">
                          Reviewing sources · {step.sources.length}
                        </p>
                        <div className="space-y-1">
                          {step.sources.map((source, idx) => (
                            <a
                              key={idx}
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-xs text-neutral-400 hover:text-neutral-200 bg-[#1f1f1f] hover:bg-[#2a2a2a] px-3 py-2 rounded-lg transition-colors group"
                            >
                              {source.favicon ? (
                                <img
                                  src={source.favicon}
                                  alt=""
                                  className="w-4 h-4 rounded"
                                />
                              ) : (
                                <div className="w-4 h-4 bg-[#3f3f3f] rounded flex items-center justify-center text-[10px]">
                                  {source.domain[0].toUpperCase()}
                                </div>
                              )}
                              <span className="flex-1 truncate">{source.title}</span>
                              <span className="text-[10px] text-neutral-600 group-hover:text-neutral-500">
                                {source.domain}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Sources */}
          {sources.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-neutral-300 mb-3">
                All sources ({sources.length})
              </h3>
              <div className="space-y-1">
                {sources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-neutral-300 hover:text-neutral-100 bg-[#1f1f1f] hover:bg-[#2a2a2a] px-4 py-3 rounded-lg transition-colors group"
                  >
                    {source.favicon ? (
                      <img
                        src={source.favicon}
                        alt=""
                        className="w-5 h-5 rounded"
                      />
                    ) : (
                      <div className="w-5 h-5 bg-[#3f3f3f] rounded flex items-center justify-center text-xs">
                        {source.domain[0].toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium">{source.title}</p>
                      <p className="text-xs text-neutral-500 truncate">
                        {source.domain}
                      </p>
                    </div>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {steps.length === 0 && sources.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">📚</div>
              <p className="text-sm text-neutral-400">
                No sources available for this response
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
