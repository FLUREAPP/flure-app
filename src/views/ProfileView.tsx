import React, { useEffect, useState } from 'react';
import { UserProfile, Post } from '../types';
import { getAvatarById } from '../lib/avatars';
import { getAuthHeader } from '../lib/firebaseClient';
import { Lock, Mail, Calendar, ShieldCheck, MessageSquareText, Heart, MessageCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Footer } from '../components/Footer';

interface ProfileViewProps {
  user: UserProfile;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user }) => {
  const avatar = getAvatarById(user.avatar);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/user/posts', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil postingan Anda.');
      setUserPosts(data.posts || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat postingan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserPosts();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Profile Card Header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className={`w-20 h-20 rounded-2xl ${avatar.bg} ${avatar.color} flex items-center justify-center text-3xl font-bold shadow-sm shrink-0`}>
            {avatar.icon}
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-extrabold text-[#0B1F41]">
                Pengguna Anonim ({avatar.name})
              </h2>
              <span className="px-2 py-0.5 text-xs font-bold bg-[#2E8FE0]/10 text-[#2E8FE0] rounded-full border border-[#2E8FE0]/20">
                Verifikasi 18+
              </span>
            </div>

            {/* Email (Private, only visible to owner) */}
            <div className="p-3 bg-gray-50 border border-gray-200/80 rounded-xl inline-block w-full sm:w-auto text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-[#6B7280]">
                <Lock size={14} className="text-[#2E8FE0]" />
                <span>Email Akun (Privat — Hanya Anda yang melihat):</span>
              </div>
              <p className="text-sm font-semibold text-[#0B1F41] mt-1 flex items-center gap-2">
                <Mail size={16} className="text-[#6B7280]" />
                {user.email}
              </p>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-[#6B7280] pt-1">
              <div className="flex items-center gap-1">
                <MessageSquareText size={14} className="text-[#2E8FE0]" />
                <span><strong>{userPosts.length}</strong> Postingan Dibuat</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>Akun Terlindungi</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* User Posts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-200">
          <h3 className="text-lg font-bold text-[#0B1F41]">Daftar Postingan Anda</h3>
          <button
            onClick={fetchUserPosts}
            className="flex items-center gap-1.5 text-xs text-[#2E8FE0] font-semibold hover:underline"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Muat Ulang</span>
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center bg-white border border-gray-200 rounded-2xl text-xs text-[#6B7280]">
            Memuat daftar postingan...
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        ) : userPosts.length === 0 ? (
          <div className="p-8 text-center bg-white border border-gray-200 rounded-2xl">
            <p className="text-sm text-[#6B7280] font-medium">
              Anda belum pernah membuat postingan.
            </p>
          </div>
        ) : (
          userPosts.map((post) => (
            <div key={post.id} className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs space-y-3">
              <div className="flex items-center justify-between text-xs text-[#6B7280]">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full ${avatar.bg} ${avatar.color} flex items-center justify-center text-xs font-bold`}>
                    {avatar.icon}
                  </div>
                  <span className="font-semibold text-[#0B1F41]">Anda</span>
                </div>
                <span>{new Date(post.createdAt).toLocaleString('id-ID')}</span>
              </div>

              <p className="text-sm text-[#0B1F41] whitespace-pre-wrap leading-relaxed">
                {post.content}
              </p>

              <div className="flex items-center gap-4 text-xs font-semibold text-[#6B7280] pt-2 border-t border-gray-100">
                <span className="flex items-center gap-1.5 text-[#2E8FE0]">
                  <Heart size={15} className="fill-[#2E8FE0]" />
                  {post.likeCount} Suka
                </span>
                <span className="flex items-center gap-1.5">
                  <MessageCircle size={15} />
                  {post.commentCount} Komentar
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <Footer />
    </div>
  );
};
