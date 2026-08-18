// NexCart - Firebase Authentication & User Service
import { auth, db } from "./firebase.js";
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
// import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";
import { showToast } from "./state.js";

// Ensure local persistence for sessions
try {
  setPersistence(auth, browserLocalPersistence);
} catch (e) {
  console.warn("Persistence setting note:", e);
}

/**
 * Register User & Save to Firestore
 * User document structure:
 * {
 *   uid: "",
 *   fullName: "",
 *   email: "",
 *   role: "user",
 *   createdAt: timestamp
 * }
 */
export async function registerUser(fullName, email, password) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const user = cred.user;

    await updateProfile(user, { displayName: fullName });

    const userData = {
      uid: user.uid,
      fullName: fullName,
      name: fullName, // compatibility alias
      email: email,
      role: "user",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80",
      createdAt: serverTimestamp()
    };

    await setDoc(doc(db, "users", user.uid), userData);
    
    // Dispatch automated welcome email notification
    try {
      const { sendWelcomeEmail } = await import("./email-service.js");
      await sendWelcomeEmail(fullName, email);
    } catch(e) {}

    showToast("Welcome to NexCart!", "Account created successfully.", "success");
    return { success: true, user: userData };
  } catch (error) {
    showToast("Registration Error", error.message, "error");
    throw error;
  }
}

/**
 * User Login
 */
export async function loginUser(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, "users", cred.user.uid));
    let profile = null;

    if (userDoc.exists()) {
      profile = userDoc.data();
    } else {
      profile = {
        uid: cred.user.uid,
        fullName: cred.user.displayName || email.split("@")[0],
        name: cred.user.displayName || email.split("@")[0],
        email: cred.user.email,
        role: "user",
        createdAt: serverTimestamp()
      };
      await setDoc(doc(db, "users", cred.user.uid), profile);
    }

    showToast("Signed In", `Welcome back, ${profile.fullName || profile.name}!`, "success");
    return { success: true, user: profile };
  } catch (error) {
    showToast("Login Failed", error.message, "error");
    throw error;
  }
}

/**
 * User Logout
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    showToast("Signed Out", "You have been logged out.", "info");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 400);
  } catch (error) {
    showToast("Logout Error", error.message, "error");
  }
}

/**
 * Password Reset
 */
export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    showToast("Email Sent", "Password reset instructions sent to your email.", "success");
    return true;
  } catch (error) {
    showToast("Reset Failed", error.message, "error");
    throw error;
  }
}

/**
 * Get Current User Profile from Firestore
 */
export async function getCurrentUserProfile() {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (!user) {
        resolve(null);
        return;
      }
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          resolve({ uid: user.uid, ...userDoc.data() });
        } else {
          resolve({
            uid: user.uid,
            fullName: user.displayName || user.email.split("@")[0],
            name: user.displayName || user.email.split("@")[0],
            email: user.email,
            role: "user"
          });
        }
      } catch (err) {
        console.warn("Error fetching user profile:", err);
        resolve({
          uid: user.uid,
          fullName: user.displayName || user.email.split("@")[0],
          name: user.displayName || user.email.split("@")[0],
          email: user.email,
          role: "user"
        });
      }
    });
  });
}

/**
 * Route Guard: Require Authenticated User
 */
export async function requireAuth(redirectUrl = "login.html") {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    const current = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `${redirectUrl}?redirect=${current}`;
    return null;
  }
  return profile;
}

/**
 * Route Guard: Require Admin Role
 * Redirects non-admins away immediately
 */
export async function requireAdmin(redirectUrl = "index.html") {
  const profile = await getCurrentUserProfile();
  if (!profile || profile.role !== "admin") {
    showToast("Access Denied", "Administrator permissions required.", "error");
    window.location.href = redirectUrl;
    return null;
  }
  return profile;
}

/**
 * Upload Avatar to Firebase Storage
 */
// export async function uploadAvatar(file, uid) {
//   try {
//     const storageRef = ref(storage, `avatars/${uid}_${Date.now()}_${file.name}`);
//     const snapshot = await uploadBytes(storageRef, file);
//     const downloadUrl = await getDownloadURL(snapshot.ref);
//     await updateDoc(doc(db, "users", uid), { avatarUrl: downloadUrl });
//     showToast("Avatar Updated", "Your profile photo has been updated.", "success");
//     return downloadUrl;
//   } catch (error) {
//     showToast("Upload Error", error.message, "error");
//     throw error;
//   }
// }

/**
 * Update Profile
 */
export async function updateUserProfile(data) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  await updateDoc(doc(db, "users", user.uid), data);
  if (data.fullName || data.name) {
    await updateProfile(user, { displayName: data.fullName || data.name });
  }
  showToast("Profile Saved", "Your profile details have been updated.", "success");
}
