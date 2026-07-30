import express from 'express';
import path from 'path';
import fs from 'fs';
import { adminAuth, adminDb, apiKey, FieldValue } from './server/firebaseAdmin.ts';
import { verifyAuthToken, AuthenticatedRequest } from './server/middleware/auth.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Memory store for failed login attempts lockout
  const loginAttempts = new Map<string, { failedCount: number; lockoutUntil: number }>();

  // ==================== AUTH ENDPOINTS ====================

  // 1. Register User (Age verification on server)
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, birthDate } = req.body;

      if (!email || !password || !birthDate) {
        res.status(400).json({ error: 'Email, password, dan tanggal lahir wajib diisi.' });
        return;
      }

      // Server-side Age calculation
      const today = new Date();
      const birth = new Date(birthDate);
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }

      if (age < 18) {
        res.status(400).json({ error: 'Maaf, FLURE hanya untuk pengguna berusia 18 tahun ke atas.' });
        return;
      }

      // Email uniqueness check
      try {
        await adminAuth.getUserByEmail(email);
        res.status(400).json({ error: 'Email sudah terdaftar.' });
        return;
      } catch (err: any) {
        if (err.code !== 'auth/user-not-found') {
          // If different auth error, log and pass
        }
      }

      // Create user in Firebase Auth
      const userRecord = await adminAuth.createUser({
        email,
        password,
      });

      // Create user document in Firestore
      await adminDb.collection('users').doc(userRecord.uid).set({
        uid: userRecord.uid,
        email: email,
        birthDate: birthDate,
        age: age,
        profileCompleted: false,
        createdAt: new Date().toISOString(),
      });

      // Custom token for client sign-in
      const customToken = await adminAuth.createCustomToken(userRecord.uid);
      res.json({ message: 'Registrasi berhasil', customToken, uid: userRecord.uid });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(500).json({ error: error.message || 'Gagal melakukan registrasi.' });
    }
  });

  // 2. Login User (5 failed attempts lockout)
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email dan password wajib diisi.' });
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      const attempts = loginAttempts.get(cleanEmail) || { failedCount: 0, lockoutUntil: 0 };

      // Check lockout status
      if (attempts.lockoutUntil > Date.now()) {
        const remainingSec = Math.ceil((attempts.lockoutUntil - Date.now()) / 1000);
        res.status(429).json({
          error: `Terlalu banyak percobaan gagal. Akses dikunci selama ${remainingSec} detik.`,
        });
        return;
      }

      // Verify password via REST API Identity Toolkit
      const resp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, password, returnSecureToken: true }),
        }
      );

      const data = await resp.json();

      if (!resp.ok || data.error) {
        attempts.failedCount += 1;
        if (attempts.failedCount >= 5) {
          attempts.lockoutUntil = Date.now() + 60000; // 60 seconds lockout
          attempts.failedCount = 0;
          loginAttempts.set(cleanEmail, attempts);
          res.status(429).json({
            error: '5 kali gagal login berturut-turut. Percobaan dikunci selama 60 detik.',
          });
          return;
        }
        loginAttempts.set(cleanEmail, attempts);
        res.status(400).json({
          error: `Email atau password salah. (Percobaan ${attempts.failedCount}/5)`,
        });
        return;
      }

      // Success - reset failed count
      loginAttempts.delete(cleanEmail);

      const customToken = await adminAuth.createCustomToken(data.localId);
      res.json({ customToken, uid: data.localId });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Terjadi kesalahan sistem saat login.' });
    }
  });

  // ==================== USER PROFILE ENDPOINTS ====================

  // Complete Profile
  app.post('/api/user/profile', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { gender, avatar } = req.body;

      if (!gender) {
        res.status(400).json({ error: 'Jenis kelamin wajib dipilih.' });
        return;
      }

      await adminDb.collection('users').doc(req.uid!).update({
        gender,
        avatar: avatar || 'avatar-1',
        profileCompleted: true,
        updatedAt: new Date().toISOString(),
      });

      res.json({ success: true, message: 'Profil berhasil diperbarui.' });
    } catch (error: any) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Gagal memperbarui profil.' });
    }
  });

  // Get current user details
  app.get('/api/user/me', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const doc = await adminDb.collection('users').doc(req.uid!).get();
      if (!doc.exists) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }
      res.json({ user: doc.data() });
    } catch (error: any) {
      console.error('Get user me error:', error);
      res.status(500).json({ error: 'Gagal mengambil data profil.' });
    }
  });

  // ==================== FEED & POSTS ENDPOINTS ====================

  // Create Post (Server Spam check: max 3 per 18 sec)
  app.post('/api/posts', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { content } = req.body;

      if (!content || !content.trim()) {
        res.status(400).json({ error: 'Konten postingan tidak boleh kosong.' });
        return;
      }

      if (content.trim().length > 2000) {
        res.status(400).json({ error: 'Konten postingan maksimal 2000 karakter.' });
        return;
      }

      // Spam Prevention Check: Max 3 posts per 18 seconds
      const eighteenSecondsAgo = new Date(Date.now() - 18000).toISOString();
      const recentPostsSnap = await adminDb
        .collection('posts')
        .where('authorUid', '==', req.uid)
        .where('createdAt', '>=', eighteenSecondsAgo)
        .get();

      if (recentPostsSnap.size >= 3) {
        res.status(429).json({ error: 'Terdeteksi spam. Coba lagi sebentar lagi.' });
        return;
      }

      // Fetch user avatar
      const userDoc = await adminDb.collection('users').doc(req.uid!).get();
      const userAvatar = userDoc.data()?.avatar || 'avatar-1';

      const postRef = adminDb.collection('posts').doc();
      const newPost = {
        id: postRef.id,
        authorUid: req.uid,
        authorAvatar: userAvatar,
        content: content.trim(),
        likes: [],
        likeCount: 0,
        commentCount: 0,
        createdAt: new Date().toISOString(),
      };

      await postRef.set(newPost);
      res.json({ success: true, post: newPost });
    } catch (error: any) {
      console.error('Create post error:', error);
      res.status(500).json({ error: 'Gagal membuat postingan.' });
    }
  });

  // Get Feed Posts
  app.get('/api/posts', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const snap = await adminDb.collection('posts').get();
      const posts = snap.docs.map((doc) => {
        const data = doc.data();
        const likesArr = data.likes || [];
        return {
          id: doc.id,
          ...data,
          likeCount: data.likeCount || likesArr.length,
          commentCount: data.commentCount || 0,
          isLiked: likesArr.includes(req.uid),
          isOwner: data.authorUid === req.uid,
        };
      });

      // Sort by createdAt descending
      posts.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      res.json({ posts });
    } catch (error: any) {
      console.error('Get posts error:', error);
      res.status(500).json({ error: 'Gagal mengambil postingan.' });
    }
  });

  // Like / Unlike Post
  app.post('/api/posts/:postId/like', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId } = req.params;
      const postRef = adminDb.collection('posts').doc(postId);
      const postDoc = await postRef.get();

      if (!postDoc.exists) {
        res.status(404).json({ error: 'Postingan tidak ditemukan.' });
        return;
      }

      const postData = postDoc.data()!;
      let likes: string[] = postData.likes || [];
      const uid = req.uid!;

      let isLiked = false;
      if (likes.includes(uid)) {
        likes = likes.filter((id) => id !== uid);
      } else {
        likes.push(uid);
        isLiked = true;
      }

      await postRef.update({
        likes: likes,
        likeCount: likes.length,
      });

      res.json({ success: true, isLiked, likeCount: likes.length });
    } catch (error: any) {
      console.error('Like error:', error);
      res.status(500).json({ error: 'Gagal memperbarui menyukai postingan.' });
    }
  });

  // ==================== COMMENTS ENDPOINTS ====================

  // Add Comment (max 500 chars)
  app.post('/api/posts/:postId/comments', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId } = req.params;
      const { content } = req.body;

      if (!content || !content.trim()) {
        res.status(400).json({ error: 'Komentar tidak boleh kosong.' });
        return;
      }

      if (content.trim().length > 500) {
        res.status(400).json({ error: 'Komentar maksimal 500 karakter.' });
        return;
      }

      const postRef = adminDb.collection('posts').doc(postId);
      const postDoc = await postRef.get();
      if (!postDoc.exists) {
        res.status(404).json({ error: 'Postingan tidak ditemukan.' });
        return;
      }

      const userDoc = await adminDb.collection('users').doc(req.uid!).get();
      const userAvatar = userDoc.data()?.avatar || 'avatar-1';

      const commentRef = postRef.collection('comments').doc();
      const newComment = {
        id: commentRef.id,
        postId,
        authorUid: req.uid,
        authorAvatar: userAvatar,
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };

      await commentRef.set(newComment);
      await postRef.update({
        commentCount: FieldValue.increment(1),
      });

      res.json({ success: true, comment: newComment });
    } catch (error: any) {
      console.error('Add comment error:', error);
      res.status(500).json({ error: 'Gagal menambahkan komentar.' });
    }
  });

  // Get Comments for Post
  app.get('/api/posts/:postId/comments', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId } = req.params;
      const postDoc = await adminDb.collection('posts').doc(postId).get();
      if (!postDoc.exists) {
        res.status(404).json({ error: 'Postingan tidak ditemukan.' });
        return;
      }

      const postAuthorUid = postDoc.data()?.authorUid;
      const snap = await adminDb.collection('posts').doc(postId).collection('comments').get();

      const comments = snap.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          isOwner: data.authorUid === req.uid,
          isPostOwner: postAuthorUid === req.uid,
        };
      });

      comments.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      res.json({ comments });
    } catch (error: any) {
      console.error('Get comments error:', error);
      res.status(500).json({ error: 'Gagal mengambil komentar.' });
    }
  });

  // Edit Comment (by author only)
  app.put('/api/posts/:postId/comments/:commentId', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId, commentId } = req.params;
      const { content } = req.body;

      if (!content || !content.trim()) {
        res.status(400).json({ error: 'Komentar tidak boleh kosong.' });
        return;
      }

      if (content.trim().length > 500) {
        res.status(400).json({ error: 'Komentar maksimal 500 karakter.' });
        return;
      }

      const commentRef = adminDb.collection('posts').doc(postId).collection('comments').doc(commentId);
      const commentDoc = await commentRef.get();

      if (!commentDoc.exists) {
        res.status(404).json({ error: 'Komentar tidak ditemukan.' });
        return;
      }

      if (commentDoc.data()?.authorUid !== req.uid) {
        res.status(403).json({ error: 'Anda tidak berhak mengedit komentar ini.' });
        return;
      }

      await commentRef.update({
        content: content.trim(),
        updatedAt: new Date().toISOString(),
      });

      res.json({ success: true, message: 'Komentar berhasil diperbarui.' });
    } catch (error: any) {
      console.error('Edit comment error:', error);
      res.status(500).json({ error: 'Gagal memperbarui komentar.' });
    }
  });

  // Delete Comment (by comment author OR post owner)
  app.delete('/api/posts/:postId/comments/:commentId', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId, commentId } = req.params;

      const postDoc = await adminDb.collection('posts').doc(postId).get();
      if (!postDoc.exists) {
        res.status(404).json({ error: 'Postingan tidak ditemukan.' });
        return;
      }

      const commentRef = adminDb.collection('posts').doc(postId).collection('comments').doc(commentId);
      const commentDoc = await commentRef.get();

      if (!commentDoc.exists) {
        res.status(404).json({ error: 'Komentar tidak ditemukan.' });
        return;
      }

      const isCommentAuthor = commentDoc.data()?.authorUid === req.uid;
      const isPostOwner = postDoc.data()?.authorUid === req.uid;

      if (!isCommentAuthor && !isPostOwner) {
        res.status(403).json({ error: 'Anda tidak berhak menghapus komentar ini.' });
        return;
      }

      await commentRef.delete();
      await adminDb.collection('posts').doc(postId).update({
        commentCount: FieldValue.increment(-1),
      });

      res.json({ success: true, message: 'Komentar berhasil dihapus.' });
    } catch (error: any) {
      console.error('Delete comment error:', error);
      res.status(500).json({ error: 'Gagal menghapus komentar.' });
    }
  });

  // Get Current User's Own Posts
  app.get('/api/user/posts', verifyAuthToken, async (req: AuthenticatedRequest, res) => {
    try {
      const snap = await adminDb.collection('posts').where('authorUid', '==', req.uid).get();
      const posts = snap.docs.map((doc) => {
        const data = doc.data();
        const likesArr = data.likes || [];
        return {
          id: doc.id,
          ...data,
          likeCount: data.likeCount || likesArr.length,
          commentCount: data.commentCount || 0,
          isLiked: likesArr.includes(req.uid),
          isOwner: true,
        };
      });

      posts.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      res.json({ posts });
    } catch (error: any) {
      console.error('Get user posts error:', error);
      res.status(500).json({ error: 'Gagal mengambil postingan pengguna.' });
    }
  });

  // ==================== VITE MIDDLEWARE SETUP ====================

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath, (err) => {
          if (err && !res.headersSent) {
            res.status(500).send('Error loading application index');
          }
        });
      } else {
        res.status(404).send('Static build files not found. Please build the application.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FLURE server running on http://localhost:${PORT}`);
  });
}

startServer();
