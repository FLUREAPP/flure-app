import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../firebaseAdmin.ts';

export interface AuthenticatedRequest extends Request {
  uid?: string;
  email?: string;
}

export async function verifyAuthToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token autentikasi tidak ditemukan.' });
    return;
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    req.uid = decodedToken.uid;
    req.email = decodedToken.email;
    next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    res.status(401).json({ error: 'Sesi tidak valid atau telah kadaluarsa. Silakan login kembali.' });
  }
}
