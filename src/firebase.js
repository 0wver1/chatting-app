import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBKQoHo82xjulxfdQz1GZzSZl0Zx8DGh-A",
  authDomain: "messaging-app-react-bf248.firebaseapp.com",
  projectId: "messaging-app-react-bf248",
  storageBucket: "messaging-app-react-bf248.firebasestorage.app",
  messagingSenderId: "969301336640",
  appId: "1:969301336640:web:1eaf689dab1434524035a5",
  measurementId: "G-W6BECHMHWH",
  // This is the line that fixes the issue
  databaseURL: "https://messaging-app-react-bf248-default-rtdb.europe-west1.firebasedatabase.app/",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export Firebase services
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const rtdb = getDatabase(app);