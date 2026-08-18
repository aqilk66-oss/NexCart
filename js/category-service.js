// NexCart - Category Management Service
import { db, storage } from "./firebase.js";
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";
import { CATEGORIES_METADATA } from "./seed-data.js";
import { showToast } from "./state.js";

const CATEGORIES_COLLECTION = "categories";

/**
 * Ensure Categories are seeded in Firestore
 */
export async function ensureCategoriesSeeded() {
  try {
    const colRef = collection(db, CATEGORIES_COLLECTION);
    const snap = await getDocs(colRef);
    if (snap.empty) {
      for (const cat of CATEGORIES_METADATA) {
        await setDoc(doc(db, CATEGORIES_COLLECTION, cat.slug.toLowerCase().replace(/[^a-z0-9]/g, '-')), {
          name: cat.name,
          slug: cat.slug,
          imageUrl: cat.icon,
          description: `Explore premium products in ${cat.name}`,
          itemCount: cat.itemCount,
          createdAt: serverTimestamp()
        });
      }
    }
  } catch (err) {
    console.warn("Category seeding notice:", err);
  }
}

/**
 * Get All Categories
 */
export async function getAllCategories() {
  try {
    const colRef = collection(db, CATEGORIES_COLLECTION);
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    await ensureCategoriesSeeded();
    const newSnap = await getDocs(colRef);
    if (!newSnap.empty) {
      return newSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return CATEGORIES_METADATA.map(c => ({
      id: c.slug.toLowerCase(),
      name: c.name,
      slug: c.slug,
      imageUrl: c.icon,
      description: `Curated ${c.name} collection`
    }));
  } catch (e) {
    console.warn("Categories fetch fallback:", e);
    return CATEGORIES_METADATA.map(c => ({
      id: c.slug.toLowerCase(),
      name: c.name,
      slug: c.slug,
      imageUrl: c.icon,
      description: `Curated ${c.name} collection`
    }));
  }
}

/**
 * Upload Category Image to Firebase Storage
 */
export async function uploadCategoryImage(file) {
  try {
    const fileName = `categories/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
    const storageRef = ref(storage, fileName);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  } catch (err) {
    showToast("Storage Error", err.message, "error");
    throw err;
  }
}

/**
 * Admin: Add Category
 */
export async function createCategory(catData) {
  try {
    const slug = catData.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const docRef = doc(db, CATEGORIES_COLLECTION, slug);
    await setDoc(docRef, {
      ...catData,
      slug: slug,
      createdAt: serverTimestamp()
    });
    showToast("Category Added", `Category "${catData.name}" created.`, "success");
    return slug;
  } catch (err) {
    showToast("Error", err.message, "error");
    throw err;
  }
}

/**
 * Admin: Update Category
 */
export async function updateCategory(id, catData) {
  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, id);
    await updateDoc(docRef, {
      ...catData,
      updatedAt: serverTimestamp()
    });
    showToast("Category Updated", "Category details saved.", "success");
  } catch (err) {
    showToast("Update Error", err.message, "error");
    throw err;
  }
}

/**
 * Admin: Delete Category
 */
export async function deleteCategory(id) {
  try {
    await deleteDoc(doc(db, CATEGORIES_COLLECTION, id));
    showToast("Category Deleted", "Category removed from database.", "info");
  } catch (err) {
    showToast("Delete Error", err.message, "error");
    throw err;
  }
}
