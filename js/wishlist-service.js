// NexCart - Firestore Wishlist & Recently Viewed Products Manager
import { db } from "./firebase.js";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { getCurrentUserProfile } from "./auth.js";
import { showToast, addToCart } from "./state.js";

const RECENTLY_VIEWED_KEY = "nexcart_recently_viewed";

// --- Recently Viewed Products ---
export async function trackRecentlyViewedProduct(product) {
  if (!product || !product.id) return;

  // 1. LocalStorage for guest persistence
  let localList = [];
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (raw) localList = JSON.parse(raw);
  } catch (e) {}

  localList = localList.filter(p => p.id !== product.id);
  localList.unshift({
    id: product.id,
    name: product.name,
    price: product.price,
    discountPrice: product.discountPrice,
    imageUrl: product.imageUrl || (product.images && product.images[0]) || product.image,
    category: product.category
  });
  localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(localList.slice(0, 8)));

  // 2. Firestore for authenticated users
  const user = await getCurrentUserProfile();
  if (user && user.uid) {
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        recentlyViewedIds: arrayUnion(product.id)
      });
    } catch (e) {
      console.warn("Recently viewed Firestore sync note:", e);
    }
  }
}

export function getRecentlyViewedProducts() {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

// --- Firestore User Wishlist ---
export async function getUserFirestoreWishlist(uid) {
  if (!uid) return [];
  try {
    const docRef = doc(db, "wishlists", uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data().items || [];
    }
  } catch (e) {
    console.warn("Firestore wishlist fetch note:", e);
  }
  return [];
}

export async function toggleFirestoreWishlist(product) {
  const user = await getCurrentUserProfile();
  if (!user || !user.uid) {
    showToast("Please Sign In", "Sign in to save items to your personal cloud wishlist.", "info");
    return false;
  }

  const docRef = doc(db, "wishlists", user.uid);
  const existing = await getUserFirestoreWishlist(user.uid);
  const exists = existing.some(i => i.id === product.id);

  let updatedList;
  if (exists) {
    updatedList = existing.filter(i => i.id !== product.id);
    showToast("Wishlist Updated", `Removed "${product.name}" from your cloud wishlist.`, "info");
  } else {
    updatedList = [
      ...existing,
      {
        id: product.id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        imageUrl: product.imageUrl || (product.images && product.images[0]) || product.image,
        category: product.category,
        rating: product.rating || 4.8
      }
    ];
    showToast("Saved to Wishlist", `"${product.name}" added to your cloud wishlist!`, "success");
  }

  await setDoc(docRef, { items: updatedList, updatedAt: new Date().toISOString() });
  window.dispatchEvent(new CustomEvent("nexcart:wishlist-updated", { detail: { wishlist: updatedList } }));
  return !exists;
}
