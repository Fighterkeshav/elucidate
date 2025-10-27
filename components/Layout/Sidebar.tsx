'use client';

import { usePathname } from 'next/navigation';
import { 
  ScriptLogoIcon, 
  PlusIcon,
  LogoutIcon,
  HistoryIcon,
  ListIcon,
  CodeIcon,
  InfoIcon,
  CommunityIcon,
  GithubIcon,
  XIcon,
  InstagramIcon,
  FeedbackIcon,
  RocketIcon,
  CrownIcon,
  ChatIcon
} from '../icons';
import { CollapsibleNavItem } from './CollapsibleNavItem';
import { NavItem } from './NavItem';
import { ThemeSelector } from './ThemeSelector';
import { UserProfile } from './UserProfile';

interface SidebarProps {
  user: {
    name: string;
    plan: string;
    avatar: string;
  };
  recentChats: Array<{ id: string; title: string }>;
}

export function Sidebar({ user, recentChats }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-60 bg-[#171717] flex flex-col h-screen text-neutral-200">
      {/* Logo */}
      <div className="p-4 flex items-center gap-2">
        <ScriptLogoIcon width={28} height={28} color="#10a37f" />
        <span className="text-xl font-semibold text-neutral-100">scira</span>
      </div>

      {/* New Chat Button */}
      <div className="px-3 mb-2">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-white/5 hover:bg-white/10 text-neutral-200 rounded-lg text-sm font-medium transition-colors">
          <PlusIcon width={18} height={18} />
          <span>New Chat</span>
        </button>
      </div>

      {/* Lookout */}
      <div className="px-3 mb-2">
        <NavItem
          label="Lookout"
          icon={<LogoutIcon width={18} height={18} />}
          path="/lookout"
          isActive={pathname === '/lookout'}
        />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto scrollbar-hidden">
        {/* Recent */}
        <CollapsibleNavItem
          label="Recent"
          icon={<HistoryIcon width={18} height={18} />}
          defaultOpen={true}
        >
          {recentChats.map((chat) => (
            <NavItem
              key={chat.id}
              label={chat.title}
              icon={<ChatIcon width={16} height={16} />}
              path={`/chat/${chat.id}`}
            />
          ))}
          <NavItem
            label="View All"
            icon={<ListIcon width={16} height={16} />}
            path="/history"
          />
        </CollapsibleNavItem>

        {/* Tools */}
        <div className="mt-2">
          <CollapsibleNavItem
            label="Tools"
            icon={<CodeIcon width={18} height={18} />}
          >
            <NavItem label="API" path="/tools/api" />
            <NavItem label="XQL (Beta)" path="/tools/xql" />
          </CollapsibleNavItem>
        </div>

        {/* Information */}
        <div className="mt-2">
          <NavItem
            label="Information"
            icon={<InfoIcon width={18} height={18} />}
            path="/information"
          />
        </div>

        {/* Community */}
        <div className="mt-2">
          <CollapsibleNavItem
            label="Community"
            icon={<CommunityIcon width={18} height={18} />}
          >
            <NavItem
              label="GitHub"
              icon={<GithubIcon width={16} height={16} />}
              onClick={() => window.open('https://github.com', '_blank')}
            />
            <NavItem
              label="X.com"
              icon={<XIcon width={16} height={16} />}
              onClick={() => window.open('https://x.com', '_blank')}
            />
            <NavItem
              label="Instagram"
              icon={<InstagramIcon width={16} height={16} />}
              onClick={() => window.open('https://instagram.com', '_blank')}
            />
            <NavItem
              label="Feedback"
              icon={<FeedbackIcon width={16} height={16} />}
              path="/feedback"
            />
            <NavItem
              label="Deploy"
              icon={<RocketIcon width={16} height={16} />}
              path="/deploy"
            />
          </CollapsibleNavItem>
        </div>
      </nav>

      {/* Upgrade to Pro */}
      <div className="px-3 py-3">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
          <CrownIcon width={18} height={18} />
          <span>Upgrade to Pro</span>
        </button>
      </div>

      {/* Theme Selector */}
      <ThemeSelector />

      {/* User Profile */}
      <UserProfile
        name={user.name}
        plan={user.plan}
        avatar={user.avatar}
      />
    </aside>
  );
}