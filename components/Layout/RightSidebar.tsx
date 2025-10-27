'use client';

import { useState } from 'react';
import { MoreIcon, PlusIcon } from '../icons';
import type { Project } from '@/types';

interface RightSidebarProps {
  projects: Project[];
  onAddProject: () => void;
}

export function RightSidebar({ projects, onAddProject }: RightSidebarProps) {
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  return (
    <aside className="w-80 bg-white dark:bg-gray-900 border-l border-neutral-200 dark:border-gray-700 flex flex-col h-screen">
      {/* Header */}
      <div className="px-4 py-4 border-b border-neutral-200 dark:border-gray-700 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">Projects ({projects.length})</h2>
        <button
          onClick={() => setMenuOpen(menuOpen === 'header' ? null : 'header')}
          className="p-1 hover:bg-neutral-100 dark:hover:bg-gray-800 rounded transition-colors"
        >
          <MoreIcon width={20} height={20} color="#6b7280" />
        </button>
      </div>

      {/* New Project Button */}
      <div className="px-4 py-3">
        <button
          onClick={onAddProject}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-neutral-100 dark:bg-gray-800 hover:bg-neutral-200 dark:hover:bg-gray-700 text-neutral-900 dark:text-white rounded-lg text-sm font-medium transition-colors"
        >
          <PlusIcon width={16} height={16} />
          New Project
        </button>
      </div>

      {/* Projects List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="space-y-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="p-3 bg-neutral-50 dark:bg-gray-800 hover:bg-neutral-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors group"
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-sm font-medium text-neutral-900 dark:text-white line-clamp-1">
                  {project.title}
                </h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(menuOpen === project.id ? null : project.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-neutral-200 dark:hover:bg-gray-600 rounded transition-all"
                >
                  <MoreIcon width={16} height={16} color="#6b7280" />
                </button>
              </div>
              <p className="text-xs text-neutral-500 dark:text-gray-400 line-clamp-2">{project.description}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
