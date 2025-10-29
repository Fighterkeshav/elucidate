'use client';

export function WelcomeSection() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="w-12 h-12 mb-6 flex items-center justify-center">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3" stroke="#10a37f" strokeWidth="2" fill="none" />
          <circle cx="12" cy="6" r="1.5" fill="#10a37f" />
          <circle cx="18" cy="12" r="1.5" fill="#10a37f" />
          <circle cx="12" cy="18" r="1.5" fill="#10a37f" />
          <circle cx="6" cy="12" r="1.5" fill="#10a37f" />
          <path d="M12 9V6M15 12H18M12 15V18M9 12H6" stroke="#10a37f" strokeWidth="1.5" />
        </svg>
      </div>
      <h1 className="text-4xl font-semibold text-white mb-2">Elucidate</h1>
    </div>
  );
}
