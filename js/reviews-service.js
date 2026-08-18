// NexCart - Product Reviews Service (Firestore Integration)
import { db } from "./firebase.js";
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { showToast } from "./state.js";

const REVIEWS_COLLECTION = "reviews";

/**
 * Get all reviews for a specific product
 */
export async function getProductReviews(productId) {
  try {
    const colRef = collection(db, REVIEWS_COLLECTION);
    const q = query(colRef, where("productId", "==", productId));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => new Date(b.clientTimestamp || 0) - new Date(a.clientTimestamp || 0));
    return list;
  } catch (err) {
    console.warn("Reviews fetch notice:", err);
    return [];
  }
}

/**
 * Submit or Add Review
 */
export async function addProductReview(reviewData) {
  try {
    const payload = {
      ...reviewData,
      rating: Number(reviewData.rating),
      createdAt: serverTimestamp(),
      clientTimestamp: new Date().toISOString()
    };
    const docRef = await addDoc(collection(db, REVIEWS_COLLECTION), payload);
    showToast("Review Posted", "Thank you for reviewing this product!", "success");
    return docRef.id;
  } catch (err) {
    showToast("Review Error", err.message, "error");
    throw err;
  }
}

/**
 * Delete Review
 */
export async function deleteProductReview(reviewId) {
  try {
    await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId));
    showToast("Review Deleted", "Your review has been removed.", "info");
  } catch (err) {
    showToast("Delete Error", err.message, "error");
    throw err;
  }
}
