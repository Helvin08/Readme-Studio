import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  type Firestore,
} from "firebase/firestore";
import { ReadmeProject } from "@/types/readme";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

function ensureFirebase() {
  if (!isFirebaseConfigured()) return { app: null, auth: null, db: null };
  if (!app) {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
  return { app, auth, db };
}

export async function signInWithGoogle(): Promise<User | null> {
  const { auth: firebaseAuth } = ensureFirebase();
  if (!firebaseAuth) {
    throw new Error("Firebase is not configured. Running in local storage mode.");
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(firebaseAuth, provider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  const { auth: firebaseAuth } = ensureFirebase();
  if (firebaseAuth) {
    await firebaseSignOut(firebaseAuth);
  }
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  const { auth: firebaseAuth } = ensureFirebase();
  if (!firebaseAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, callback);
}

export async function saveProjectToCloud(userId: string, project: ReadmeProject): Promise<void> {
  const { db: firestore } = ensureFirebase();
  if (!firestore) return;
  await setDoc(doc(firestore, "projects", project.id), {
    ...project,
    userId,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteProjectFromCloud(projectId: string): Promise<void> {
  const { db: firestore } = ensureFirebase();
  if (!firestore) return;
  await deleteDoc(doc(firestore, "projects", projectId));
}

export async function loadProjectsFromCloud(userId: string): Promise<ReadmeProject[]> {
  const { db: firestore } = ensureFirebase();
  if (!firestore) return [];
  const q = query(collection(firestore, "projects"), where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as ReadmeProject);
}
