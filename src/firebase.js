import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCJ7g7h-rb2-Qt4IMlCKcoNElI-B2Ybr5c",
  authDomain: "qr-attendance-288d7.firebaseapp.com",
  projectId: "qr-attendance-288d7",
  storageBucket: "qr-attendance-288d7.firebasestorage.app",
  messagingSenderId: "435094990132",
  appId: "1:435094990132:web:ac35065b8fa4827a3c8961"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
