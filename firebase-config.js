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

// Optional: email sending with EmailJS (free). Lets you (1) get an email when someone sends the contact form
// and (2) reply from admin.html straight to the visitor's email. Setup steps are in README.md.
// Leave the values empty to switch it off (Reply will then open your email app instead).
export const EMAILJS = {
  publicKey: "",
  serviceId: "",
  replyTemplate: "",   // template that sends YOUR reply to the visitor
  notifyTemplate: ""   // template that tells YOU a new message arrived
};
