'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

interface NavItemProps {
  label: string;
  icon?: ReactNode;
  path?: string;
  onClick?: () => void;
  isActive?: boolean;
}

export function NavItem({ label, icon, path, onClick, isActive = false }: NavItemProps) {
  const className = `flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
    isActive
      ? 'bg-white/10 text-neutral-100'
      : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
  }`;

  const content = (
    <>
      {icon && <span className="w-5 h-5 flex items-center justify-center">{icon}</span>}
      <span>{label}</span>
    </>
  );

  if (path) {
    return (
      <Link href={path} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={`w-full ${className}`}>
      {content}
    </button>
  );
}