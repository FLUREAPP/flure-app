import React, { useState } from 'react';
import { AVATAR_OPTIONS } from '../lib/avatars';
import { getAuthHeader } from '../lib/firebaseClient';
import { Logo } from '../components/Logo';
import { Shield, Check, ArrowRight, UserCheck } from 'lucide-react';

interface CompleteProfileViewProps {
  onComplete: () => void;
}

export const CompleteProfileView: React.FC<CompleteProfileViewProps> = ({ onComplete }) => {
  const [selectedAvatar, setSelectedAvatar] = useState('avatar-1');
  const [gender, setGender] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender) {
      setError('Mohon pilih jenis kelamin Anda.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({
          gender,
          avatar: selectedAvatar,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyimpan profil.');
      }

      onComplete();
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan profil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-6 bg-white border border-gray-200 rounded-2xl shadow-sm my-8">
      <div className="text-center mb-6">
        <div className="inline-block p-3 bg-[#F7F9FC] rounded-2xl border border-gray-100 mb-2">
          <Logo size={48} />
        </div>
        <h2 className="text-2xl font-extrabold text-[#0B1F41]">Lengkapi Profil Anonim</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          Langkah terakhir sebelum memulai interaksi di FLURE
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Selection */}
        <div>
          <label className="block text-xs font-bold text-[#0B1F41] uppercase tracking-wider mb-2">
            Pilih Avatar Anonim (Opsional)
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {AVATAR_OPTIONS.map((avatar) => {
              const isSelected = selectedAvatar === avatar.id;
              return (
                <button
                  type="button"
                  key={avatar.id}
                  onClick={() => setSelectedAvatar(avatar.id)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-center relative ${
                    isSelected
                      ? 'border-[#2E8FE0] bg-[#2E8FE0]/5 ring-2 ring-[#2E8FE0]/20'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full ${avatar.bg} ${avatar.color} flex items-center justify-center text-lg font-bold shadow-sm`}
                  >
                    {avatar.icon}
                  </div>
                  <span className="text-xs font-semibold text-[#0B1F41]">{avatar.name}</span>
                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-[#2E8FE0] text-white rounded-full p-0.5">
                      <Check size={12} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender Selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold text-[#0B1F41] uppercase tracking-wider">
              Jenis Kelamin (Wajib)
            </label>
            <span className="text-xs text-red-500 font-semibold">*Diperlukan</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'Pria', label: 'Pria' },
              { id: 'Wanita', label: 'Wanita' },
              { id: 'Rahasia', label: 'Rahasia / Lainnya' },
            ].map((option) => (
              <button
                type="button"
                key={option.id}
                onClick={() => setGender(option.id)}
                className={`py-3 px-3 rounded-xl border text-sm font-semibold transition-all ${
                  gender === option.id
                    ? 'border-[#2E8FE0] bg-[#2E8FE0] text-white shadow-sm'
                    : 'border-gray-200 bg-white text-[#0B1F41] hover:bg-gray-50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Mandatory Privacy Note */}
          <div className="mt-3 p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-2.5 text-xs text-[#0B1F41]">
            <Shield size={16} className="text-[#2E8FE0] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-bold">Informasi Privasi:</strong> Jenis kelamin Anda tersimpan dengan aman di server dan <span className="underline font-bold text-[#2E8FE0]">TIDAK AKAN</span> pernah ditampilkan kepada pengguna lain di platform FLURE.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 bg-[#2E8FE0] hover:bg-[#2578be] text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50"
        >
          {loading ? (
            <span>Menyimpan data...</span>
          ) : (
            <>
              <UserCheck size={18} />
              <span>Selesaikan & Masuk ke Timeline</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
