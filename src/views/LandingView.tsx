import React from 'react';
import { Logo } from '../components/Logo';
import { ShieldCheck, Lock, Sparkles, MessageSquare, ArrowRight, UserCheck } from 'lucide-react';
import { Footer } from '../components/Footer';

interface LandingViewProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onLoginClick, onRegisterClick }) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-8 pb-4">
      <div className="max-w-3xl mx-auto px-4 text-center">
        {/* Brand Icon & Banner */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-full shadow-xs mb-6">
          <span className="w-2 h-2 rounded-full bg-[#2E8FE0] animate-pulse" />
          <span className="text-xs font-bold text-[#0B1F41]">Komunitas Sosial Anonim 18+</span>
        </div>

        <div className="flex justify-center mb-6">
          <div className="p-4 bg-white rounded-3xl border border-gray-200/80 shadow-md transform hover:scale-105 transition-transform">
            <Logo size={80} />
          </div>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0B1F41] tracking-tight leading-tight">
          Bebas Berekspresi Tanpa Identitas.
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#6B7280] max-w-xl mx-auto font-medium leading-relaxed">
          FLURE adalah platform interaksi sosial anonim yang tenang, rapi, dan terpercaya khusus untuk pengguna berusia 18 tahun ke atas.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onRegisterClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#2E8FE0] hover:bg-[#2578be] text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 text-base transition-all hover:shadow"
          >
            <span>Daftar Akun (18+)</span>
            <ArrowRight size={18} />
          </button>
          <button
            onClick={onLoginClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-white border border-[#2E8FE0] text-[#2E8FE0] hover:bg-blue-50/50 font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 text-base transition-all"
          >
            <span>Masuk</span>
          </button>
        </div>

        {/* Features Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 text-left">
          <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2E8FE0] flex items-center justify-center mb-3">
              <Lock size={20} />
            </div>
            <h3 className="font-bold text-[#0B1F41] text-sm">Privasi & Anonimitas</h3>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              Identitas pribadi Anda tidak pernah ditampilkan ke pengguna lain. Tulis cerita dan pikiran Anda secara tenang.
            </p>
          </div>

          <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2E8FE0] flex items-center justify-center mb-3">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-bold text-[#0B1F41] text-sm">Verifikasi Usia Server</h3>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              Sistem backend memverifikasi tanggal lahir saat registrasi untuk memastikan seluruh pengguna berusia 18+.
            </p>
          </div>

          <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2E8FE0] flex items-center justify-center mb-3">
              <MessageSquare size={20} />
            </div>
            <h3 className="font-bold text-[#0B1F41] text-sm">Anti-Spam Sistem</h3>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              Algoritma ketat di server menjaga kualitas timeline feed dari spam dan gangguan interaksi hampa.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
