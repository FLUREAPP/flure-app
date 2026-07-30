import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

let firebaseConfig: any = {};
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  }
} catch (err) {
  console.error('Failed to read firebase-applet-config.json in server:', err);
}

const projectId = firebaseConfig.projectId || process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
const databaseId = firebaseConfig.firestoreDatabaseId;

const app = !getApps().length
  ? initializeApp(projectId ? { projectId } : {})
  : getApp();

export const adminAuth = getAuth(app);
export const adminDb = (databaseId && databaseId !== '(default)') ? getFirestore(app, databaseId) : getFirestore(app);
export const apiKey = firebaseConfig.apiKey || process.env.FIREBASE_API_KEY;
export { FieldValue };

