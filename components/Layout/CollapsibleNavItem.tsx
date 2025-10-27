'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDownIcon } from '../icons';

interface CollapsibleNavItemProps {
  label: string;
  icon: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function CollapsibleNavItem({ label, icon, children, defaultOpen = false }: CollapsibleNavItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-neutral-400 hover:text-neutral-200 hover:bg-white/5 rounded-lg transition-colors"
      >
        <span className="w-5 h-5 flex items-center justify-center">{icon}</span>
        <span className="flex-1 text-left">{label}</span>
        <ChevronDownIcon
          width={16}
          height={16}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      {isOpen && <div className="mt-1 ml-8 space-y-1">{children}</div>}
    </div>
  );
}