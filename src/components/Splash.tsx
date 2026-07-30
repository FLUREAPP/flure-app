import React from 'react';
import { Logo } from './Logo';

export const Splash: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4 animate-fade-in text-center px-4">
        <div className="p-4 bg-[#F7F9FC] rounded-2xl border border-gray-100 shadow-sm">
          <Logo size={72} />
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F41]">FLURE</h1>
          <span className="px-2 py-0.5 text-xs font-bold bg-[#2E8FE0]/10 text-[#2E8FE0] rounded-full border border-[#2E8FE0]/20">
            18+
          </span>
        </div>
        <p className="text-sm text-[#6B7280] max-w-xs font-medium">
          Platform Interaksi Sosial Anonim
        </p>
        <div className="mt-6 flex items-center gap-1.5 text-xs text-[#6B7280]">
          <div className="w-2 h-2 rounded-full bg-[#2E8FE0] animate-ping" />
          <span>Memuat sistem aman...</span>
        </div>
      </div>
    </div>
  );
};
