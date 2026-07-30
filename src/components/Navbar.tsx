import React from 'react';
import { Logo } from './Logo';
import { UserProfile } from '../types';
import { getAvatarById } from '../lib/avatars';
import { MessageSquareText, User, LogOut, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  user: UserProfile | null;
  activeTab: 'feed' | 'profile' | 'complete-profile';
  setActiveTab: (tab: 'feed' | 'profile') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onLogout,
}) => {
  const avatar = getAvatarById(user?.avatar);

  return (
    <header className="sticky top-0 z-40 bg-[#0B1F41] text-white shadow-md border-b border-navy-800">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo Badge in White Card */}
        <div className="flex items-center gap-3">
          <div className="bg-white p-1.5 rounded-lg shadow-sm flex items-center justify-center transition-transform hover:scale-105">
            <Logo size={24} />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-lg tracking-wide text-white">FLURE</span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#2E8FE0] text-white rounded">
              18+
            </span>
          </div>
        </div>

        {/* Navigation Actions */}
        {user ? (
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'feed'
                  ? 'bg-[#2E8FE0] text-white shadow-sm'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <MessageSquareText size={16} />
              <span className="hidden sm:inline">Timeline Feed</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#2E8FE0] text-white shadow-sm'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className={`w-5 h-5 rounded-full ${avatar.bg} ${avatar.color} flex items-center justify-center text-xs font-bold`}>
                {avatar.icon}
              </span>
              <span className="hidden sm:inline">Profil</span>
            </button>

            <button
              onClick={onLogout}
              title="Keluar"
              className="flex items-center justify-center p-2 rounded-lg text-gray-300 hover:text-red-400 hover:bg-white/10 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-medium text-gray-300">
            <ShieldCheck size={16} className="text-[#2E8FE0]" />
            <span className="hidden sm:inline">Pengguna Terverifikasi 18+</span>
          </div>
        )}
      </div>
    </header>
  );
};
