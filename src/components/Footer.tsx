import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 py-6 border-t border-gray-200/60 text-center text-xs text-[#6B7280]">
      <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-medium text-[#0B1F41]">
          FLURE dikembangkan dan dirancang oleh <span className="font-semibold text-[#2E8FE0]">Rizky Mahreza</span>.
        </p>
        <div className="flex items-center gap-3 text-gray-500">
          <span className="bg-[#0B1F41]/5 px-2 py-0.5 rounded text-[11px] font-semibold text-[#0B1F41]">
            18+ Only
          </span>
          <span>•</span>
          <span>Sistem Anonim Terenkripsi</span>
        </div>
      </div>
    </footer>
  );
};
