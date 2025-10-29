'use client';

interface Source {
  url: string;
  title: string;
  snippet?: string;
  content?: string;
}

interface SourcesPanelProps {
  sources: Source[];
  isOpen: boolean;
  onToggle: () => void;
}

export function SourcesPanel({ sources, isOpen, onToggle }: SourcesPanelProps) {
  if (sources.length === 0) return null;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="fixed right-4 top-20 z-50 bg-[#2f2f2f] hover:bg-[#3f3f3f] text-white px-4 py-2 rounded-lg shadow-lg transition-colors flex items-center gap-2"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span className="text-sm font-medium">Sources ({sources.length})</span>
      </button>

      {/* Sidebar */}
      <div
        className={`fixed right-0 top-0 h-full w-96 bg-[#1a1a1a] border-l border-[#2f2f2f] shadow-2xl transform transition-transform duration-300 z-40 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#2f2f2f]">
            <h2 className="text-lg font-semibold text-white">Sources</h2>
            <button
              onClick={onToggle}
              className="p-2 hover:bg-[#2f2f2f] rounded-lg transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Sources list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {sources.map((source, index) => (
              <a
                key={index}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-[#2f2f2f] hover:bg-[#3f3f3f] rounded-lg transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#1a1a1a] rounded-full flex items-center justify-center text-sm font-medium text-[#10a37f]">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white group-hover:text-[#10a37f] transition-colors line-clamp-2 mb-1">
                      {source.title || 'Untitled'}
                    </div>
                    {source.snippet && (
                      <div className="text-xs text-[#888] line-clamp-3 mb-2">
                        {source.snippet}
                      </div>
                    )}
                    <div className="text-xs text-[#666] truncate">
                      {new URL(source.url).hostname}
                    </div>
                  </div>
                  <svg
                    className="flex-shrink-0 w-4 h-4 text-[#666] group-hover:text-[#10a37f] transition-colors"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={onToggle}
        />
      )}
    </>
  );
}
