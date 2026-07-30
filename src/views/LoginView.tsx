import React, { useState, useEffect } from 'react';
import { Logo } from '../components/Logo';
import { Lock, Mail, KeyRound, ArrowRight, AlertCircle, Clock } from 'lucide-react';
import { signInWithCustomToken, auth } from '../lib/firebaseClient';

interface LoginViewProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onSuccess, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (lockoutSeconds !== null && lockoutSeconds > 0) {
      timer = setInterval(() => {
        setLockoutSeconds((prev) => (prev !== null && prev > 1 ? prev - 1 : null));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Mohon isi email dan password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          // Lockout response
          const match = data.error.match(/(\d+)\s*detik/);
          if (match && match[1]) {
            setLockoutSeconds(parseInt(match[1], 10));
          } else {
            setLockoutSeconds(60);
          }
        }
        throw new Error(data.error || 'Gagal masuk.');
      }

      // Sign in with custom token
      if (data.customToken) {
        await signInWithCustomToken(auth, data.customToken);
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Email atau password tidak sesuai.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white border border-gray-200 rounded-2xl shadow-sm my-8">
      <div className="text-center mb-6">
        <div className="inline-block p-3 bg-[#F7F9FC] rounded-2xl border border-gray-100 mb-3">
          <Logo size={48} />
        </div>
        <h2 className="text-2xl font-extrabold text-[#0B1F41]">Masuk ke FLURE</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          Lanjutkan interaksi sosial anonim yang aman
        </p>
      </div>

      {lockoutSeconds !== null && lockoutSeconds > 0 ? (
        <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800 text-sm font-medium">
          <Clock size={20} className="shrink-0 mt-0.5 text-amber-600 animate-spin" />
          <div>
            <p className="font-bold">Akses Login Terkunci Sementara</p>
            <p className="text-xs text-amber-700 mt-1">
              Terlalu banyak percobaan gagal (5x). Silakan tunggu{' '}
              <span className="font-extrabold text-amber-900 underline">{lockoutSeconds} detik</span>{' '}
              sebelum mencoba lagi.
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-sm font-medium">
          <AlertCircle size={20} className="shrink-0 mt-0.5 text-red-600" />
          <div className="flex-1">{error}</div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#0B1F41] uppercase tracking-wider mb-1.5">
            Email
          </label>
          <div className="relative">
            <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="email"
              required
              disabled={lockoutSeconds !== null && lockoutSeconds > 0}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-[#0B1F41] placeholder-[#6B7280] focus:outline-none focus:border-[#2E8FE0] focus:ring-2 focus:ring-[#2E8FE0]/20 transition-all disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0B1F41] uppercase tracking-wider mb-1.5">
            Password
          </label>
          <div className="relative">
            <KeyRound size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="password"
              required
              disabled={lockoutSeconds !== null && lockoutSeconds > 0}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password Anda"
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-[#0B1F41] placeholder-[#6B7280] focus:outline-none focus:border-[#2E8FE0] focus:ring-2 focus:ring-[#2E8FE0]/20 transition-all disabled:opacity-60"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || (lockoutSeconds !== null && lockoutSeconds > 0)}
          className="w-full mt-2 py-3 px-4 bg-[#2E8FE0] hover:bg-[#2578be] text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50"
        >
          {loading ? (
            <span>Memverifikasi akun...</span>
          ) : (
            <>
              <span>Masuk</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-gray-100 text-center">
        <p className="text-xs text-[#6B7280]">
          Belum punya akun FLURE?{' '}
          <button
            onClick={onSwitchToRegister}
            className="text-[#2E8FE0] font-bold hover:underline"
          >
            Daftar Sekarang (18+)
          </button>
        </p>
      </div>
    </div>
  );
};
