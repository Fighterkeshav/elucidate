interface UserProfileProps {
  name: string;
  plan: string;
  avatar: string;
}

export function UserProfile({ name, plan, avatar }: UserProfileProps) {
  return (
    <div className="px-3 py-4 border-t border-white/10">
      <div className="flex items-center gap-3">
        <img
          src={avatar}
          alt={name}
          className="w-10 h-10 rounded-full"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-100 truncate">{name}</p>
          <p className="text-xs text-neutral-500 truncate">{plan}</p>
        </div>
      </div>
    </div>
  );
}