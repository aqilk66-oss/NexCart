import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAI2bEEcwLqeC6MpJ1iox1HmY4UcIYMcvU",
  authDomain: "nexcart-e75c7.firebaseapp.com",
  projectId: "nexcart-e75c7",
  storageBucket: "nexcart-e75c7.firebasestorage.app",
  messagingSenderId: "184824427263",
  appId: "1:184824427263:web:b04188f8268f1d377152ca",
  measurementId: "G-NJE8W9ZEV3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);

// Export services
export { app, auth, db };

console.log("Firebase initialized successfully!");
console.log("Authentication initialized successfully!");
console.log("Firestore initialized successfully!");


// temp
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

async function testFirestore() {
  try {
    const snapshot = await getDocs(collection(db, "products"));

    console.log("✅ FIRESTORE TEST PASSED");
    console.log("Products found:", snapshot.size);

  } catch (error) {
    console.error("❌ FIRESTORE TEST FAILED");
    console.error("Code:", error.code);
    console.error("Message:", error.message);
  }
}

testFirestore();