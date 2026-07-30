import React, { useState, useEffect } from 'react';
import { UserProfile, Post, Comment } from '../types';
import { getAvatarById } from '../lib/avatars';
import { getAuthHeader } from '../lib/firebaseClient';
import {
  MessageSquare,
  Heart,
  MessageCircle,
  Send,
  AlertCircle,
  Pencil,
  Trash2,
  X,
  Check,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Clock,
  TrendingUp,
  UserCheck,
  Hash,
  Info,
} from 'lucide-react';
import { Footer } from '../components/Footer';

interface FeedViewProps {
  user: UserProfile;
}

export const FeedView: React.FC<FeedViewProps> = ({ user }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);

  // Comments state per post
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>({});
  const [commentInputMap, setCommentInputMap] = useState<Record<string, string>>({});
  const [loadingCommentsMap, setLoadingCommentsMap] = useState<Record<string, boolean>>({});

  // Editing comment state
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');

  const myAvatar = getAvatarById(user.avatar);

  const fetchPosts = async () => {
    setLoadingPosts(true);
    setError(null);
    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/posts', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengambil postingan.');
      setPosts(data.posts || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat postingan.');
    } finally {
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Handle Post Creation
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    if (content.length > 2000) {
      setError('Konten postingan maksimal 2000 karakter.');
      return;
    }

    setPosting(true);
    setError(null);

    try {
      const headers = await getAuthHeader();
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({ content: content.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat postingan.');
      }

      setContent('');
      fetchPosts();
    } catch (err: any) {
      setError(err.message || 'Gagal mengirim postingan.');
    } finally {
      setPosting(false);
    }
  };

  // Handle Like Toggle
  const handleToggleLike = async (postId: string) => {
    // Optimistic UI update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newLiked = !p.isLiked;
          return {
            ...p,
            isLiked: newLiked,
            likeCount: newLiked ? p.likeCount + 1 : Math.max(0, p.likeCount - 1),
          };
        }
        return p;
      })
    );

    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers,
      });
      const data = await res.json();
      if (!res.ok) {
        // Rollback on failure
        fetchPosts();
      } else {
        // Sync with exact server count
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, isLiked: data.isLiked, likeCount: data.likeCount }
              : p
          )
        );
      }
    } catch {
      fetchPosts();
    }
  };

  // Fetch Comments for a specific post
  const fetchComments = async (postId: string) => {
    setLoadingCommentsMap((prev) => ({ ...prev, [postId]: true }));
    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/posts/${postId}/comments`, { headers });
      const data = await res.json();
      if (res.ok) {
        setCommentsMap((prev) => ({ ...prev, [postId]: data.comments || [] }));
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoadingCommentsMap((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const toggleCommentsSection = (postId: string) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
    } else {
      setActiveCommentPostId(postId);
      fetchComments(postId);
    }
  };

  // Add Comment
  const handleAddComment = async (postId: string) => {
    const text = commentInputMap[postId] || '';
    if (!text.trim()) return;

    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({ content: text.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim komentar.');

      setCommentInputMap((prev) => ({ ...prev, [postId]: '' }));

      // Refresh comments and increment comment count on post
      fetchComments(postId);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p))
      );
    } catch (err: any) {
      alert(err.message || 'Gagal menambahkan komentar.');
    }
  };

  // Save Edit Comment
  const handleSaveEditComment = async (postId: string, commentId: string) => {
    if (!editingContent.trim()) return;

    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({ content: editingContent.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengedit komentar.');

      setEditingCommentId(null);
      setEditingContent('');
      fetchComments(postId);
    } catch (err: any) {
      alert(err.message || 'Gagal memperbarui komentar.');
    }
  };

  // Delete Comment
  const handleDeleteComment = async (postId: string, commentId: string) => {
    if (!window.confirm('Hapus komentar ini?')) return;

    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
        method: 'DELETE',
        headers,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus komentar.');

      fetchComments(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p
        )
      );
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus komentar.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar - Profile & Guidelines */}
        <div className="lg:col-span-3 space-y-5">
          {/* User Profile Mini Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl ${myAvatar.bg} ${myAvatar.color} flex items-center justify-center text-xl font-bold shadow-xs shrink-0`}>
                {myAvatar.icon}
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-[#0B1F41] text-sm truncate">
                  Anonim ({myAvatar.name})
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[11px] text-[#6B7280] font-semibold">Online & Anonim</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#0B1F41] font-medium">
                <UserCheck size={14} className="text-[#2E8FE0]" />
                <span>Status 18+ Terverifikasi</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>Privasi Data Enkripsi</span>
              </div>
            </div>
          </div>

          {/* Community Guidelines Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-extrabold text-[#0B1F41] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-[#2E8FE0]" />
              Pedoman Komunitas
            </h4>
            <ul className="text-xs text-[#6B7280] space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-[#2E8FE0] font-bold">•</span>
                <span>Saling menghormati pendapat sesama pengguna.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#2E8FE0] font-bold">•</span>
                <span>Identitas 100% tersamar & aman.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#2E8FE0] font-bold">•</span>
                <span>Dilarang menyebar ujaran kebencian/spam.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Center Main Column - Post Box & Feed List */}
        <div className="lg:col-span-6 space-y-6">
          {/* Create Post Input Box */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl ${myAvatar.bg} ${myAvatar.color} flex items-center justify-center text-lg font-bold shadow-xs shrink-0`}
              >
                {myAvatar.icon}
              </div>
              <div>
                <h3 className="font-bold text-[#0B1F41] text-sm">
                  Tulis Sesuatu Secara Anonim
                </h3>
                <p className="text-[11px] text-[#6B7280]">
                  Identitas Anda aman tersembunyi
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 font-medium">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreatePost} className="space-y-3">
              <div className="relative">
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Apa yang sedang Anda pikirkan? Bagikan dengan komunitas..."
                  className="w-full p-3.5 bg-[#F7F9FC] border border-gray-200 rounded-xl text-sm text-[#0B1F41] placeholder-[#6B7280] focus:outline-none focus:bg-white focus:border-[#2E8FE0] focus:ring-2 focus:ring-[#2E8FE0]/20 transition-all resize-none"
                />
                <div className="absolute bottom-2.5 right-3 text-[11px] text-[#6B7280] font-semibold">
                  {content.length}/2000
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-xs text-[#6B7280] font-medium">
                  <ShieldCheck size={15} className="text-[#2E8FE0]" />
                  <span>Proteksi Anti-Spam Server</span>
                </div>

                <button
                  type="submit"
                  disabled={posting || !content.trim()}
                  className="py-2 px-5 bg-[#2E8FE0] hover:bg-[#2578be] text-white font-bold rounded-xl shadow-xs text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
                >
                  {posting ? (
                    <span>Mengirim...</span>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>Buat Postingan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

      {/* Feed List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-extrabold text-[#0B1F41] flex items-center gap-2">
            <Sparkles size={18} className="text-[#2E8FE0]" />
            Timeline Komunitas
          </h2>
          <button
            onClick={fetchPosts}
            className="flex items-center gap-1 text-xs text-[#2E8FE0] font-semibold hover:underline"
          >
            <RefreshCw size={13} className={loadingPosts ? 'animate-spin' : ''} />
            <span>Segarkan</span>
          </button>
        </div>

        {loadingPosts ? (
          <div className="p-12 bg-white border border-gray-200 rounded-2xl text-center text-xs text-[#6B7280] font-medium">
            Memuat timeline feed...
          </div>
        ) : posts.length === 0 ? (
          /* Empty Feed Requirement */
          <div className="p-10 bg-white border border-gray-200 rounded-2xl text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2E8FE0] flex items-center justify-center mx-auto">
              <MessageSquare size={24} />
            </div>
            <div>
              <p className="text-base font-bold text-[#0B1F41]">
                Belum ada apa pun di sini. Jadilah yang pertama menulis sesuatu.
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                Suara Anda berharga bagi komunitas anonim FLURE.
              </p>
            </div>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="py-2.5 px-6 bg-[#2E8FE0] hover:bg-[#2578be] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              Buat Postingan
            </button>
          </div>
        ) : (
          posts.map((post) => {
            const authorAv = getAvatarById(post.authorAvatar);
            const isCommentsOpen = activeCommentPostId === post.id;
            const comments = commentsMap[post.id] || [];

            return (
              <div
                key={post.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3.5 transition-shadow hover:shadow-sm"
              >
                {/* Author Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl ${authorAv.bg} ${authorAv.color} flex items-center justify-center text-base font-bold shadow-xs shrink-0`}
                    >
                      {authorAv.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#0B1F41]">
                          Pengguna Anonim ({authorAv.name})
                        </span>
                        {post.isOwner && (
                          <span className="px-1.5 py-0.2 text-[10px] font-bold bg-[#2E8FE0]/10 text-[#2E8FE0] rounded">
                            Anda
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#6B7280]">
                        {new Date(post.createdAt).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        •{' '}
                        {new Date(post.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <p className="text-sm text-[#0B1F41] whitespace-pre-wrap leading-relaxed">
                  {post.content}
                </p>

                {/* Interactions */}
                <div className="flex items-center gap-4 pt-2 border-t border-gray-100 text-xs font-semibold text-[#6B7280]">
                  <button
                    onClick={() => handleToggleLike(post.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                      post.isLiked
                        ? 'text-rose-600 bg-rose-50'
                        : 'hover:bg-gray-100 text-[#6B7280]'
                    }`}
                  >
                    <Heart
                      size={16}
                      className={post.isLiked ? 'fill-rose-600 text-rose-600' : ''}
                    />
                    <span>{post.likeCount} Suka</span>
                  </button>

                  <button
                    onClick={() => toggleCommentsSection(post.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                      isCommentsOpen
                        ? 'text-[#2E8FE0] bg-blue-50'
                        : 'hover:bg-gray-100 text-[#6B7280]'
                    }`}
                  >
                    <MessageCircle size={16} />
                    <span>{post.commentCount} Komentar</span>
                  </button>
                </div>

                {/* Comment Section Drawer */}
                {isCommentsOpen && (
                  <div className="mt-4 pt-3 border-t border-gray-100 space-y-3 bg-[#F7F9FC] p-4 rounded-xl">
                    <h4 className="text-xs font-extrabold text-[#0B1F41] uppercase tracking-wider">
                      Komentar ({comments.length})
                    </h4>

                    {/* Comment List */}
                    {loadingCommentsMap[post.id] ? (
                      <p className="text-xs text-[#6B7280]">Memuat komentar...</p>
                    ) : comments.length === 0 ? (
                      <p className="text-xs text-[#6B7280] italic">
                        Belum ada komentar. Tulis komentar pertama!
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {comments.map((comment) => {
                          const comAv = getAvatarById(comment.authorAvatar);
                          const isEditing = editingCommentId === comment.id;

                          return (
                            <div
                              key={comment.id}
                              className="p-3 bg-white border border-gray-200/80 rounded-xl space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-6 h-6 rounded-lg ${comAv.bg} ${comAv.color} flex items-center justify-center text-xs font-bold`}
                                  >
                                    {comAv.icon}
                                  </div>
                                  <span className="text-xs font-bold text-[#0B1F41]">
                                    Anonim ({comAv.name})
                                  </span>
                                  {comment.isOwner && (
                                    <span className="text-[10px] bg-blue-100 text-[#2E8FE0] font-bold px-1 rounded">
                                      Anda
                                    </span>
                                  )}
                                  <span className="text-[10px] text-[#6B7280]">
                                    {new Date(comment.createdAt).toLocaleTimeString('id-ID', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>

                                {/* Action Buttons: Edit (by author), Delete (by author OR post owner) */}
                                <div className="flex items-center gap-1">
                                  {comment.isOwner && !isEditing && (
                                    <button
                                      onClick={() => {
                                        setEditingCommentId(comment.id);
                                        setEditingContent(comment.content);
                                      }}
                                      title="Edit Komentar"
                                      className="p-1 text-gray-400 hover:text-[#2E8FE0]"
                                    >
                                      <Pencil size={13} />
                                    </button>
                                  )}
                                  {(comment.isOwner || comment.isPostOwner) && (
                                    <button
                                      onClick={() => handleDeleteComment(post.id, comment.id)}
                                      title="Hapus Komentar"
                                      className="p-1 text-gray-400 hover:text-red-500"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Comment Content or Edit Form */}
                              {isEditing ? (
                                <div className="space-y-2 pt-1">
                                  <input
                                    type="text"
                                    maxLength={500}
                                    value={editingContent}
                                    onChange={(e) => setEditingContent(e.target.value)}
                                    className="w-full p-2 text-xs bg-gray-50 border border-[#2E8FE0] rounded-lg text-[#0B1F41] focus:outline-none"
                                  />
                                  <div className="flex items-center justify-end gap-2 text-xs">
                                    <button
                                      onClick={() => setEditingCommentId(null)}
                                      className="px-2 py-1 bg-gray-200 text-gray-700 rounded-md font-semibold"
                                    >
                                      Batal
                                    </button>
                                    <button
                                      onClick={() => handleSaveEditComment(post.id, comment.id)}
                                      className="px-2.5 py-1 bg-[#2E8FE0] text-white rounded-md font-semibold"
                                    >
                                      Simpan
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs text-[#0B1F41] leading-relaxed">
                                  {comment.content}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Add Comment Input */}
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="text"
                        maxLength={500}
                        value={commentInputMap[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputMap((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                        placeholder="Tulis komentar... (maks 500 karakter)"
                        className="flex-1 p-2.5 bg-white border border-gray-200 rounded-xl text-xs text-[#0B1F41] placeholder-[#6B7280] focus:outline-none focus:border-[#2E8FE0]"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        disabled={!(commentInputMap[post.id] || '').trim()}
                        className="p-2.5 bg-[#2E8FE0] hover:bg-[#2578be] text-white font-bold rounded-xl disabled:opacity-50 transition-all shrink-0"
                      >
                        <Send size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
        </div>

        {/* Right Sidebar - Trending Topics & Developer Info */}
        <div className="lg:col-span-3 space-y-5">
          {/* Trending Topics Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-extrabold text-[#0B1F41] uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp size={15} className="text-[#2E8FE0]" />
              Topik Populer
            </h4>

            <div className="space-y-2">
              {[
                { tag: '#CurhatMalam', posts: '142 postingan' },
                { tag: '#Karier18Plus', posts: '98 postingan' },
                { tag: '#RelasiAnonim', posts: '76 postingan' },
                { tag: '#OpiniBebas', posts: '54 postingan' },
                { tag: '#DiskusiHangat', posts: '31 postingan' },
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setContent((prev) => (prev ? `${prev} ${item.tag}` : item.tag));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-[#F7F9FC] hover:bg-blue-50/70 border border-transparent hover:border-[#2E8FE0]/30 transition-all group flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0B1F41] group-hover:text-[#2E8FE0] flex items-center gap-1">
                      <Hash size={12} className="text-[#2E8FE0]" />
                      <span>{item.tag.replace('#', '')}</span>
                    </p>
                    <p className="text-[10px] text-[#6B7280]">{item.posts}</p>
                  </div>
                  <span className="text-[10px] text-[#2E8FE0] opacity-0 group-hover:opacity-100 font-semibold transition-opacity">
                    +Tambah
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* About FLURE Platform Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-extrabold text-[#0B1F41] uppercase tracking-wider flex items-center gap-1.5">
              <Info size={15} className="text-[#2E8FE0]" />
              Tentang Proyek FLURE
            </h4>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              FLURE adalah platform interaksi sosial anonim untuk pengguna 18 tahun ke atas.
            </p>
            <div className="p-2.5 bg-[#F7F9FC] rounded-xl text-[11px] text-[#0B1F41] font-medium space-y-1 border border-gray-200/80">
              <p><strong>Pengembang Single:</strong> Rizky Mahreza</p>
              <p className="text-[#6B7280] font-mono text-[10px]">rizkymahrezaweb@gmail.com</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <Footer />
      </div>
    </div>
  );
};
