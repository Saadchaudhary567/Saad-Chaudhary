// Paste YOUR Firebase web-app config here (Firebase Console -> Project settings -> Your apps -> Config).
// Until you do, the website simply shows its built-in content and admin.html cannot log in.
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};
// Email you will use to log in to admin.html (must match firestore.rules)
export const ADMIN_EMAIL = "admin@saadportfolio.com";
